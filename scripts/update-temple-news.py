"""Weekly link index. No article bodies, images, third party scripts or credentials."""
import json, re, os, sys, time, hashlib, urllib.request, urllib.parse, urllib.robotparser
import xml.etree.ElementTree as ET
import socket,ipaddress,base64
from urllib.error import HTTPError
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
def public_address(address):
    u=urllib.parse.urlsplit(address)
    if u.scheme!='https' or not u.hostname or u.username or u.password or u.port not in (None,443):raise ValueError('Chỉ đọc HTTPS công khai cổng 443')
    if u.hostname.lower()=='localhost' or u.hostname.endswith(('.local','.internal')):raise ValueError('Không đọc mạng nội bộ')
    addresses=socket.getaddrinfo(u.hostname,443,type=socket.SOCK_STREAM)
    if not addresses or any(not ipaddress.ip_address(row[4][0]).is_global for row in addresses):raise ValueError('Không đọc IP riêng hoặc địa chỉ nội bộ')
    return address
class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        public_address(newurl)
        if not url(newurl,req.full_url): raise ValueError('Redirect ra ngoài nguồn đã cấu hình')
        return super().redirect_request(req,fp,code,msg,headers,newurl)
def fetch(address):
    public_address(address)
    with urllib.request.build_opener(SafeRedirect()).open(urllib.request.Request(address,headers={'User-Agent':UA}),timeout=12) as r:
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
    return out[:40]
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
    return out[:40]
def merge(old,news,source,now):
    rows={r['url']:r for r in old if r.get('source_id')==source['id']}
    for r in news:rows[r['url']]={**r,'id':hashlib.sha256((source['id']+r['url']).encode()).hexdigest()[:24],'source_id':source['id'],'collected_at':now}
    return sorted(rows.values(),key=lambda r:(r.get('published_at') or '',r.get('collected_at','')),reverse=True)[:120]
def load_sources():
    if os.environ.get('TEMPLE_SOURCES_MODE')!='database':return json.loads((ROOT/'scripts/temple-sources.json').read_text())
    base=os.environ.get('SUPABASE_URL','').strip().rstrip('/');key=os.environ.get('SUPABASE_PUBLISHABLE_KEY','').strip()
    if not base or not key:raise ValueError('Cần cấu hình GitHub Actions variables SUPABASE_URL và SUPABASE_PUBLISHABLE_KEY một lần')
    allowed=key.startswith('sb_publishable_')
    if key.startswith('eyJ'):
        try:allowed=json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'==='))['role']=='anon'
        except Exception:allowed=False
    if not allowed:raise ValueError('Chỉ dùng publishable/anon key; không dùng service_role hoặc secret key')
    public_address(base)
    endpoint=base+'/rest/v1/temple_news_sources?select=id,name,website,enabled&enabled=eq.true&order=created_at.asc&limit=51'
    headers={'apikey':key}
    if key.startswith('eyJ'):headers['Authorization']='Bearer '+key
    def registry_read(address):
        with urllib.request.build_opener(SafeRedirect()).open(urllib.request.Request(address,headers=headers),timeout=20) as r:
            payload=r.read(200001)
            if len(payload)>200000:raise ValueError('Danh sách nguồn quá lớn')
        return json.loads(payload)
    rows=registry_read(endpoint)
    pending=registry_read(base+'/rest/v1/temple_news_dispatch?select=source_id,requested_at,status&status=neq.error&limit=51')
    if not isinstance(rows,list) or len(rows)>50:raise ValueError('Tối đa 50 nguồn cho một lịch chạy')
    return [{**r,'feed_url':r['website'],'adapter':'auto','pending_at':next((x['requested_at'] for x in pending if x['source_id']==r['id']),None)} for r in rows if r.get('enabled') and isinstance(r.get('name'),str) and isinstance(r.get('id'),str)]
def read_source(source):
    base=source['website'];cache={};requests=0;robot=None
    def read(address):
        nonlocal robot,requests
        if address in cache:return cache[address]
        if not url(address,base):raise ValueError('Nguồn dẫn sang tên miền khác')
        if robot is None:
            robot=urllib.robotparser.RobotFileParser()
            try:robot.parse(fetch(urllib.parse.urljoin(base,'/robots.txt')).splitlines())
            except HTTPError as e:
                if e.code==404:robot.parse([])
                else:raise
        if not robot.can_fetch(UA,address):raise ValueError('Nguồn không cho phép đọc tự động')
        if requests>=7:raise ValueError('Đã đạt giới hạn kiểm tra nguồn')
        requests+=1;cache[address]=fetch(address);return cache[address]
    payload=read(base);method=source.get('adapter','auto')
    if method=='hoangphap' or urllib.parse.urlsplit(base).hostname in ('chuahoangphap.com.vn','www.chuahoangphap.com.vn'):
        return hoangphap(payload,source),'Danh sách Tin mới',base
    if method=='rss' or payload.lstrip().startswith(('<?xml','<rss','<feed')):
        rows=rss(payload,source)
        if rows:return rows,'RSS/Atom',base
    tree=Tree();tree.feed(payload);candidates=[]
    for node in tree.root.walk():
        if node.tag=='link' and ('rss' in node.attrs.get('type','') or 'atom' in node.attrs.get('type','')):
            u=url(node.attrs.get('href'),base)
            if u:candidates.append(u)
    origin=urllib.parse.urlunsplit((*urllib.parse.urlsplit(base)[:2],'','',''))
    language=urllib.parse.urlsplit(base).path.strip('/').split('/')[0]
    paths=([language+'/blog-feed.xml'] if len(language)==2 else [])+['blog-feed.xml','feed/','rss.xml','atom.xml']
    candidates += [urllib.parse.urljoin(origin+'/',p) for p in paths]
    for candidate in dict.fromkeys(candidates):
        try:
            rows=rss(read(candidate),source)
            if rows:return rows,'RSS/Atom tự nhận diện',candidate
        except (ValueError,ET.ParseError,HTTPError,TimeoutError,urllib.error.URLError):continue
    # Only collect visibly dated article links from main/article blocks; never navigation.
    result=[]
    for block in tree.root.walk():
        if block.tag!='article':continue
        a=next((n for n in block.walk() if n.tag=='a' and n.attrs.get('href') and len(clean(n.text()))>=8),None)
        t=next((n for n in block.walk() if n.tag=='time' and n.attrs.get('datetime')),None)
        if not a or not t:continue
        link=url(a.attrs['href'],base);date=t.attrs['datetime'][:10]
        try:datetime.strptime(date,'%Y-%m-%d')
        except ValueError:continue
        if link:result.append({'title':clean(a.text())[:500],'url':link,'published_at':date})
    if result:return result[:40],'Bài viết có ngày công bố',base
    raise ValueError('Không tìm thấy RSS/Atom hoặc danh sách bài có ngày đọc được. Nguồn có thể dùng JavaScript/Google Drive; cần nguồn tin công khai phù hợp.')
def main():
    dest=ROOT/'dist/data/temple-news.json';sources=load_sources();old=json.loads(dest.read_text()) if dest.exists() else {'items':[],'sources':[]};now=datetime.now(timezone.utc).isoformat();all_items=[];states=[];target=os.environ.get('TEMPLE_SOURCE_ID','').strip()
    if target and not any(s['id']==target for s in sources):
        print('Nguồn vừa yêu cầu đã tắt hoặc bị xóa; chỉ xử lý các yêu cầu còn chờ.',flush=True);target='__pending_only__'
    if target:sources.sort(key=lambda s:s['id']!=target)
    for s in sources:
        if not s.get('enabled'):continue
        previous=next((r for r in old.get('sources',[]) if r['id']==s['id']),{})
        state={k:s[k] for k in ('id','name','website')};state.update({'checked_at':now,'last_success':previous.get('last_success'),'error':None})
        existing=[r for r in old.get('items',[]) if r.get('source_id')==s['id']]
        requested=s.get('pending_at');last=previous.get('checked_at')
        outstanding=bool(requested and (not last or datetime.fromisoformat(requested.replace('Z','+00:00'))>datetime.fromisoformat(last.replace('Z','+00:00'))))
        if target and s['id']!=target and not outstanding:
            all_items.extend(existing);states.append(previous or {**state,'error':'Chưa có kết quả cập nhật nguồn này.'});continue
        print('Đang kiểm tra nguồn:',s['name'],flush=True)
        try:
            rows,method,detected=read_source(s)
            state.update({'method':method,'detected_feed':detected})
            if not rows:raise ValueError('Không đọc được tin; giữ kết quả lần trước')
            existing=merge(existing,rows,s,now);state['last_success']=now;print('Đã đọc',len(rows),'mục từ',s['name'],flush=True)
        except Exception as e:state['error']='Chưa cập nhật được nguồn; giữ tin cũ nếu có. '+str(e)[:200];print(s['id'],str(e)[:180],file=sys.stderr)
        all_items.extend(existing);states.append(state);time.sleep(1)
    output={'schema_version':1,'checked_at':now,'schedule':'Thứ Hai hằng tuần, khoảng 07:00 (giờ Việt Nam)','sources':states,'items':sorted(all_items,key=lambda r:(r.get('published_at') or '',r.get('collected_at','')),reverse=True)}
    dest.parent.mkdir(parents=True,exist_ok=True);tmp=dest.with_suffix('.tmp');tmp.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n');os.replace(tmp,dest)
    print('Items:',len(all_items),'Sources:',len(states))
if __name__=='__main__':main()
