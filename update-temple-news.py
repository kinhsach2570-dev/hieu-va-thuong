"""Weekly link index. No article bodies, images, third party scripts or credentials."""
import json, re, os, sys, time, hashlib, urllib.request, urllib.parse, urllib.robotparser
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from datetime import datetime, timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
UA='HieuVaThuongNewsBot/1.0 (+https://tutamhieuhanh.com/tin-cac-chua.html)'
def url(value,base):
    u=urllib.parse.urlsplit(urllib.parse.urljoin(base,value or ''))
    host=urllib.parse.urlsplit(base).hostname
    if u.scheme!='https' or u.username or u.password or u.hostname!=host: return None
    return urllib.parse.urlunsplit((u.scheme,u.netloc,u.path,u.query,''))
class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not url(newurl,req.full_url): raise ValueError('Redirect ra ngoài nguồn đã cấu hình')
        return super().redirect_request(req,fp,code,msg,headers,newurl)
def fetch(address):
    with urllib.request.build_opener(SafeRedirect()).open(urllib.request.Request(address,headers={'User-Agent':UA}),timeout=25) as r:
        data=r.read(2_000_001)
        if len(data)>2_000_000:raise ValueError('Nguồn quá lớn')
        return data.decode('utf-8-sig')
class Node:
    def __init__(self,tag='',attrs=()):self.tag=tag;self.attrs=dict(attrs);self.children=[]
    def walk(self):
        yield self
        for c in self.children:
            if isinstance(c,Node):yield from c.walk()
    def text(self):return ' '.join(c.text() if isinstance(c,Node) else c for c in self.children).strip()
class Tree(HTMLParser):
    def __init__(self):super().__init__(convert_charrefs=True);self.root=Node();self.stack=[self.root]
    def handle_starttag(self,tag,attrs):
        node=Node(tag,attrs);self.stack[-1].children.append(node)
        if tag not in ('img','br','hr','meta','link','input','source','wbr','area','base','embed'):self.stack.append(node)
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,0,-1):
            if self.stack[i].tag==tag:self.stack=self.stack[:i];break
    def handle_data(self,data):self.stack[-1].children.append(data)
def clean(s):return re.sub(r'\s+',' ',s).strip()
def hoangphap(html,source):
    tree=Tree();tree.feed(html)
    groups=[n for n in tree.root.walk() if 'list-news' in n.attrs.get('class','').split()]
    if not groups:raise ValueError('Không tìm thấy mục Tin mới; cần kiểm tra cấu trúc nguồn')
    out=[]
    for n in groups[0].walk():
        if n.tag!='figure':continue
        anchor=next((a for a in n.walk() if a.tag=='a' and '/tin-tuc/chi-tiet-' in a.attrs.get('href','')),None)
        if not anchor:continue
        title=clean(anchor.attrs.get('title') or anchor.text());link=url(anchor.attrs.get('href'),source['website'])
        date_node=next((a for a in n.walk() if 'text-disable' in a.attrs.get('class','').split()),None)
        stamp=None
        if date_node:
            try:stamp=datetime.strptime(date_node.text().strip(),'%d/%m/%Y').date().isoformat()
            except ValueError:pass
        if link and title:out.append({'title':title[:500],'url':link,'published_at':stamp})
    return out[:8]
def rss(xml,source):
    root=ET.fromstring(xml);out=[]
    for node in list(root.findall('.//item'))+list(root.findall('{http://www.w3.org/2005/Atom}entry')):
        def text(tag):return node.findtext(tag) or node.findtext('{http://www.w3.org/2005/Atom}'+tag) or ''
        link=text('link')
        if not link:
            linknode=node.find('{http://www.w3.org/2005/Atom}link');link=linknode.get('href','') if linknode is not None else ''
        link=url(link,source['website']);title=clean(text('title'));stamp=None
        raw=text('pubDate') or text('published') or text('updated')
        if raw:
            try:
                from email.utils import parsedate_to_datetime
                try:stamp=parsedate_to_datetime(raw).date().isoformat()
                except (ValueError,TypeError):stamp=datetime.fromisoformat(raw.replace('Z','+00:00')).date().isoformat()
            except (ValueError,TypeError):pass
        if link and title:out.append({'title':title[:500],'url':link,'published_at':stamp})
    return out[:8]
def merge(old,news,source,now):
    rows={r['url']:r for r in old if r.get('source_id')==source['id']}
    for r in news:rows[r['url']]={**r,'id':hashlib.sha256((source['id']+r['url']).encode()).hexdigest()[:24],'source_id':source['id'],'collected_at':now}
    return sorted(rows.values(),key=lambda r:(r.get('published_at') or '',r.get('collected_at','')),reverse=True)[:120]
def main():
    dest=ROOT/'dist/data/temple-news.json';sources=json.loads((ROOT/'scripts/temple-sources.json').read_text());old=json.loads(dest.read_text()) if dest.exists() else {'items':[],'sources':[]};now=datetime.now(timezone.utc).isoformat();all_items=[];states=[]
    for s in sources:
        if not s.get('enabled'):continue
        previous=next((r for r in old.get('sources',[]) if r['id']==s['id']),{})
        state={k:s[k] for k in ('id','name','website')};state.update({'checked_at':now,'last_success':previous.get('last_success'),'error':None})
        existing=[r for r in old.get('items',[]) if r.get('source_id')==s['id']]
        try:
            address=url(s['feed_url'],s['website'])
            if not address:raise ValueError('Nguồn phải dùng HTTPS trên đúng tên miền chùa')
            robots_url=urllib.parse.urljoin(s['website'],'/robots.txt');rules=urllib.robotparser.RobotFileParser();rules.parse(fetch(robots_url).splitlines())
            if not rules.can_fetch(UA,address):raise ValueError('Nguồn không cho phép tự động thu thập')
            payload=fetch(address);rows=hoangphap(payload,s) if s['adapter']=='hoangphap' else rss(payload,s) if s['adapter']=='rss' else []
            if not rows:raise ValueError('Không đọc được tin; giữ kết quả lần trước')
            existing=merge(existing,rows,s,now);state['last_success']=now
        except Exception as e:state['error']='Chưa cập nhật được nguồn; đang giữ dữ liệu lần trước.';print(s['id'],str(e)[:180],file=sys.stderr)
        all_items.extend(existing);states.append(state);time.sleep(1)
    output={'schema_version':1,'checked_at':now,'schedule':'Thứ Hai hằng tuần, khoảng 07:00 (giờ Việt Nam)','sources':states,'items':sorted(all_items,key=lambda r:(r.get('published_at') or '',r.get('collected_at','')),reverse=True)}
    dest.parent.mkdir(parents=True,exist_ok=True);tmp=dest.with_suffix('.tmp');tmp.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n');os.replace(tmp,dest)
    print('Items:',len(all_items),'Sources:',len(states))
if __name__=='__main__':main()
