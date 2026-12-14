"use strict";

const $ = (id) => document.getElementById(id);
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const key = "atlas-cartographie-v1";
const recentColorsKey = "atlas-recent-colors-v1";
const colors = ["#67c6a3", "#f37666", "#85aeff", "#c49ae0"];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const names = {text:"Texte", link:"Article", video:"Vidéo", image:"Image", zone:"Cadre", edge:"Connexion"};
const style = (id, label, color, dash = "solid") => ({id, label, color, dash, width:3, curve:"curve", arrow:true, visible:true});
const frameLook = (color = colors[0]) => ({color,opacity:10,shape:"rect",border:"dash",width:2});
const copyFrameLook = ({color,opacity,shape,border,width}) => ({color,opacity,shape,border,width});
const card = (type,id,x,y,label) => ({type,id,x,y,w:210,label,color:colors[0],url:"",src:""});
const blank = () => ({version:1,title:"Carte sans titre",background:"#0b0b0b",backgroundImage:"",nodes:[],zones:[],edges:[],frameStyles:[],styles:[style("default","Relation",colors[0])]});
const demo = () => ({...blank(),title:"Cartographier une enquête",
  styles:[style("sources","Source directe",colors[0]),style("links","Piste à explorer",colors[1],"dash")],
  nodes:[card("text","a",45,155,"Question de départ"),card("link","b",355,55,"Article de référence"),card("video","c",355,230,"Entretien vidéo"),card("text","d",655,155,"Hypothèse à tester")],
  zones:[{id:"z",type:"zone",x:317,y:10,w:290,h:340,label:"MATÉRIAUX",color:colors[0],opacity:10,shape:"rect",border:"dash",width:2}],
  edges:[{id:"ab",from:"a",to:"b",style:"sources",label:""},{id:"ac",from:"a",to:"c",style:"sources",label:""},{id:"bd",from:"b",to:"d",style:"links",label:"à vérifier"}]});

function migrate(raw){
  const source=raw&&typeof raw==="object"?raw:{};
  const validColor=value=>/^#[0-9a-f]{6}$/i.test(value)?value:colors[0];
  const makeId=(value,prefix)=>typeof value==="string"&&value?value:prefix+uid();
  const styles=(Array.isArray(source.styles)?source.styles:[]).map((item,index)=>({
    ...style(makeId(item?.id,"style-"),typeof item?.label==="string"?item.label:"Relation",validColor(item?.color),item?.dash||"solid"),
    ...item,id:makeId(item?.id,"style-"),label:typeof item?.label==="string"?item.label:"Relation",color:validColor(item?.color),dash:["solid","dash","dot"].includes(item?.dash)?item.dash:"solid",width:Number.isFinite(item?.width)?item.width:3,curve:["straight","curve"].includes(item?.curve)?item.curve:"curve",arrow:item?.arrow!==false,visible:item?.visible!==false
  }));
  if(!styles.length)styles.push(style("default","Relation",colors[0]));
  const nodes=(Array.isArray(source.nodes)?source.nodes:[]).map((item,index)=>({...item,id:makeId(item?.id,"node-"),type:["text","link","video","image"].includes(item?.type)?item.type:"text",x:Number.isFinite(item?.x)?item.x:index*28,y:Number.isFinite(item?.y)?item.y:index*28,w:Number.isFinite(item?.w)&&item.w>=60?item.w:210,label:typeof item?.label==="string"?item.label:"",color:validColor(item?.color),url:typeof item?.url==="string"?item.url:"",src:typeof item?.src==="string"?item.src:""}));
  const frameStyles=(Array.isArray(source.frameStyles)?source.frameStyles:Array.isArray(source.frames)?source.frames:[]).map((item,index)=>({...item,id:makeId(item?.id,"frame-"),label:typeof item?.label==="string"?item.label:"Style d’élément",color:validColor(item?.color),opacity:Number.isFinite(item?.opacity)?item.opacity:10,shape:["rect","ellipse"].includes(item?.shape)?item.shape:"rect",border:["solid","dash","dot"].includes(item?.border)?item.border:"dash",width:Number.isFinite(item?.width)?item.width:2,visible:item?.visible!==false}));
  const nodeIds=new Set(nodes.map(item=>item.id)),styleIds=new Set(styles.map(item=>item.id));
  const edges=(Array.isArray(source.edges)?source.edges:[]).filter(item=>nodeIds.has(item?.from)&&nodeIds.has(item?.to)).map((item,index)=>({...item,id:makeId(item?.id,"edge-"),from:item.from,to:item.to,style:styleIds.has(item?.style)?item.style:styles[0].id,label:typeof item?.label==="string"?item.label:""}));
  const zones=(Array.isArray(source.zones)?source.zones:[]).map((item,index)=>({...item,id:makeId(item?.id,"zone-"),type:"zone",x:Number.isFinite(item?.x)?item.x:0,y:Number.isFinite(item?.y)?item.y:0,w:Number.isFinite(item?.w)&&item.w>=60?item.w:300,h:Number.isFinite(item?.h)&&item.h>=30?item.h:180,label:typeof item?.label==="string"?item.label:"",color:validColor(item?.color),opacity:Number.isFinite(item?.opacity)?item.opacity:10,shape:["rect","ellipse"].includes(item?.shape)?item.shape:"rect",border:["solid","dash","dot"].includes(item?.border)?item.border:"dash",width:Number.isFinite(item?.width)?item.width:2,visible:item?.visible!==false}));
  return {...source,version:1,title:typeof source.title==="string"?source.title:"Carte sans titre",background:validColor(source.background),backgroundImage:typeof source.backgroundImage==="string"?source.backgroundImage:"",nodes,zones,edges,styles,frameStyles};
}

function validate(doc) {
  const finite = (n) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) < 1e7;
  const str = (...xs) => xs.every((s) => typeof s === "string");
  const color = (s) => /^#[0-9a-f]{6}$/i.test(s);
  const validFrameLook = (o) => o && color(o.color) && finite(o.width) && finite(o.opacity) && ["rect","ellipse"].includes(o.shape) && ["solid","dash","dot"].includes(o.border);
  const frameStyles = doc?.frameStyles === undefined ? [] : doc.frameStyles;
  const background = doc?.background === undefined ? "#0b0b0b" : doc.background;
  const positioned = (o) => o && str(o.id,o.label) && [o.x,o.y,o.w].every(finite) && o.w >= 60 && color(o.color);
  if (doc?.version !== 1 || !str(doc.title) || !color(background) ||
    !["nodes","zones","edges","styles"].every((k) => Array.isArray(doc[k])) || !doc.styles.length ||
    !doc.nodes.every((o) => positioned(o) && ["text","link","video","image"].includes(o.type) && str(o.url,o.src)) ||
    !Array.isArray(frameStyles) || !frameStyles.every((o) => validFrameLook(o) && str(o.id,o.label) && typeof o.visible === "boolean") ||
    !doc.zones.every((o) => positioned(o) && o.type === "zone" && finite(o.h) && o.h >= 30 && validFrameLook(o) && (o.frameStyle === undefined || o.frameStyle === "" || frameStyles.some(s=>s.id===o.frameStyle))) ||
    !doc.styles.every((o) => o && str(o.id,o.label) && color(o.color) && finite(o.width) && ["solid","dash","dot"].includes(o.dash) && ["straight","curve"].includes(o.curve) && typeof o.visible === "boolean" && typeof o.arrow === "boolean") ||
    !doc.edges.every((o) => o && str(o.id,o.from,o.to,o.style,o.label) && o.from !== o.to && doc.nodes.some(n=>n.id===o.from) && doc.nodes.some(n=>n.id===o.to) && doc.styles.some(s=>s.id===o.style))) throw Error("Format Atlas non reconnu");
  const all = [...doc.nodes,...doc.zones,...doc.edges,...doc.styles,...frameStyles];
  if (new Set(all.map(o=>o.id)).size !== all.length) throw Error("Identifiants en double");
  return {...doc,background,frameStyles};
}

let doc;
try { doc = validate(migrate(JSON.parse(localStorage.getItem(key)))); } catch { doc = demo(); }
let view = {x:0,y:0,z:1}, mode = "2d", camera = {yaw:-24,pitch:18,zoom:1,x:0,y:0}, tool = "select", selected = null, selectedIds = new Set(), from = null, gesture, mouse3d, feedback, activeStyle = doc.styles[0].id;
let activeFrameStyle = "";
const undo = [], redo = [];
const board = $("board"), scene = $("scene"), cards = $("cards"), zones = $("zones"), lines = $("lines");
function save() {
  try { localStorage.setItem(key,JSON.stringify(doc)); $("status").textContent = "Brouillon enregistré"; }
  catch { $("status").textContent = "Sauvegarde locale indisponible : exportez le JSON."; }
}
function checkpoint(before = JSON.stringify(doc)) { undo.push(before); if (undo.length > 25) undo.shift(); redo.length = 0; }
function change(fn) { checkpoint(); fn(); render(); save(); }
function history(back) {
  const source = back ? undo : redo, target = back ? redo : undo;
  if (!source.length) return;
  target.push(JSON.stringify(doc)); doc = JSON.parse(source.pop()); selected = null; from = null;
  if(!getFrameStyle(activeFrameStyle))activeFrameStyle="";
  render(); save();
}
function node(tag, cls, content) { const el = document.createElement(tag); if(cls)el.className=cls; if(content!=null)el.textContent=content; return el; }
function svg(tag, props) { const el = document.createElementNS("http://www.w3.org/2000/svg",tag); for(const [k,v] of Object.entries(props))el.setAttribute(k,v); return el; }
function safeUrl(raw) { try { const url = new URL(raw); return ["https:","http:"].includes(url.protocol) ? url.href : ""; } catch { return ""; } }
function videoEmbed(raw) {
  const url = new URL(raw), host = url.hostname.replace(/^www\./,"");
  const parts = url.pathname.split("/").filter(Boolean);
  const id = host==="youtu.be" ? parts[0] : ["youtube.com","m.youtube.com"].includes(host) ? (url.searchParams.get("v") || (["shorts","embed","live"].includes(parts[0]) ? parts[1] : "")) : "";
  return /^[\w-]{11}$/.test(id || "") ? "https://www.youtube-nocookie.com/embed/"+id : "";
}
const dash = (s) => s==="dash"?"11 7":s==="dot"?"1 7":"none";
const isSelected = (id) => selectedIds.has(id) || selected?.id === id || from === id;
const byId = (id) => doc.nodes.find(n=>n.id===id);
const getStyle = (id) => doc.styles.find(s=>s.id===id);
const getFrameStyle = (id) => doc.frameStyles.find(s=>s.id===id);
const selectedElement = () => selected?.kind==="card" ? doc.nodes.find(n=>n.id===selected.id) : null;
function selectOne(next) {
  selected=next;
  selectedIds=new Set(next?.kind==="card" ? [next.id] : []);
}
function clearSelection() {
  selected=null;
  selectedIds.clear();
}
function assignFrameStyle(frame,id) {
  const previous=getFrameStyle(frame.frameStyle), next=getFrameStyle(id);
  if(previous)Object.assign(frame,copyFrameLook(previous));
  frame.frameStyle=id;
  if(next)next.visible=true;
}
const frameFill = (o) => o.color+Math.round(clamp(o.opacity,0,100)*2.55).toString(16).padStart(2,"0");
const borderStyle = {solid:"solid",dash:"dashed",dot:"dotted"};
let recentColors=[];
try { recentColors=JSON.parse(localStorage.getItem(recentColorsKey)||"[]").filter(color=>/^#[0-9a-f]{6}$/i.test(color)).slice(0,10); } catch {}
function rememberColor(color){
  if(!/^#[0-9a-f]{6}$/i.test(color))return;
  recentColors=[color.toLowerCase(),...recentColors.filter(item=>item.toLowerCase()!==color.toLowerCase())].slice(0,10);
  try { localStorage.setItem(recentColorsKey,JSON.stringify(recentColors)); } catch {}
}
function renderColorPalette(parent,input,action){
  if(!recentColors.length)return;
  const palette=node("div","recent-colors");palette.setAttribute("aria-label","Couleurs récentes");
  recentColors.forEach(color=>{const swatch=node("button","recent-color");swatch.type="button";swatch.title=color;swatch.setAttribute("aria-label","Utiliser "+color);swatch.style.backgroundColor=color;swatch.onclick=()=>{input.value=color;rememberColor(color);change(()=>action(color));};palette.append(swatch);});
  parent.append(palette);
}
function renderBackgroundPalette(){
  const parent=$("background-colors");if(!parent)return;
  parent.replaceChildren();
  const palette=node("div","recent-colors");palette.setAttribute("aria-label","Couleurs du fond");
  [...new Set([doc.background,...recentColors,...colors,"#0b0b0b"])].slice(0,10).forEach(color=>{const swatch=node("button","recent-color");swatch.type="button";swatch.title=color;swatch.setAttribute("aria-label","Utiliser "+color);swatch.style.backgroundColor=color;swatch.onclick=()=>{rememberColor(color);change(()=>{doc.background=color;});};palette.append(swatch);});
  parent.append(palette);
}
function paintTextStyle(el,o){
  Object.assign(el.style,{fontSize:`${clamp(Number(o.fontSize)||16,8,160)}px`,textAlign:o.textAlign||"center",fontWeight:o.bold?"700":"400",fontStyle:o.italic?"italic":"normal",textDecoration:o.underline?"underline":"none",color:o.textColor||"var(--ink)"});
}

function place(el,o) { Object.assign(el.style,{left:o.x+"px",top:o.y+"px",width:o.w+"px"}); if(o.h)el.style.height=o.h+"px"; }
function paintZone(o,draft=false) {
  const el = node("div","item zone"+(draft?" draft":isSelected(o.id)?" selected":""),o.label);
  el.dataset.zone=o.id; place(el,o);
  Object.assign(el.style,{borderColor:o.color,borderStyle:borderStyle[o.border],borderWidth:o.width+"px",borderRadius:o.shape==="ellipse"?"50%":"0",backgroundColor:frameFill(o)});
  if(!draft && isSelected(o.id))el.append(node("span","handle"));
  zones.append(el);
}
function renderBoard() {
  zones.replaceChildren(); cards.replaceChildren(); lines.replaceChildren();
  doc.zones.forEach(o=>paintZone(o));
  if(gesture?.draft)paintZone(gesture.draft,true);
  const sizes=new Map();
  for(const o of doc.nodes) {
    const el=node("article","item card"+(isSelected(o.id)?" selected":""));el.dataset.card=o.id;place(el,o);el.style.setProperty("--accent",o.color);
    const shared = getFrameStyle(o.frameStyle);
    if(shared) Object.assign(el.style,{borderColor:shared.color,borderStyle:borderStyle[shared.border],borderWidth:shared.width+"px",borderRadius:shared.shape==="ellipse"?"50%":"0",backgroundColor:frameFill(shared)});
    const text=node("strong","",o.label);paintTextStyle(text,o);el.append(text);
    if(o.type==="image" && /^data:image\/[\w.+-]+;base64,[a-z0-9+/=]+$/i.test(o.src)) {
      const img=node("img");img.alt=o.label;img.src=o.src;img.draggable=false;img.addEventListener("load",drawEdges,{once:true});el.append(img);
      if(o.caption&&o.captionVisible!==false)el.append(node("small","caption",o.caption));
    }
    const url=safeUrl(o.url);
    if(url && ["link","video","image","text"].includes(o.type)) {
      const a=node("a","",o.type==="video"?"Ouvrir la vidéo":o.type==="link"?"Lire l’article":"Ouvrir le lien");a.href=url;a.target="_blank";a.rel="noopener noreferrer";el.append(a);
      if(o.type==="video" && videoEmbed(url)) {
        const play=node("button","","Lire sur la carte");play.type="button";play.dataset.play=o.id;el.append(play);
      }
    }
    if(isSelected(o.id))el.append(node("span","handle"));
    cards.append(el);sizes.set(o.id,el);
  }
  function drawEdges() {
    if(sizes.size && !sizes.values().next().value.isConnected)return;
    lines.replaceChildren();
    for(const e of doc.edges) {
      const s=getStyle(e.style), a=byId(e.from), b=byId(e.to);
      if(!s?.visible || !a || !b || !sizes.has(a.id) || !sizes.has(b.id))continue;
      const ah=sizes.get(a.id).offsetHeight, bh=sizes.get(b.id).offsetHeight;
      const ax=a.x+a.w/2, ay=a.y+ah/2, bx=b.x+b.w/2, by=b.y+bh/2, dx=bx-ax, dy=by-ay;
      if(!dx&&!dy)continue;
      const f=Math.min(a.w/2/Math.abs(dx),ah/2/Math.abs(dy)), g=Math.min(b.w/2/Math.abs(dx),bh/2/Math.abs(dy));
      const x1=ax+dx*f,y1=ay+dy*f,x2=bx-dx*g,y2=by-dy*g;
      const horizontal=Math.abs(dx)>=Math.abs(dy), bend=horizontal?(x2-x1)*.5:(y2-y1)*.5;
      const c1=horizontal?[x1+bend,y1]:[x1,y1+bend], c2=horizontal?[x2-bend,y2]:[x2,y2-bend];
      const d=s.curve==="curve" ? `M ${x1} ${y1} C ${c1.join(" ")} ${c2.join(" ")} ${x2} ${y2}` : `M ${x1} ${y1} L ${x2} ${y2}`;
      const group=svg("g",{}); const path=svg("path",{d,fill:"none",stroke:s.color,"stroke-width":s.width,"stroke-dasharray":dash(s.dash),"stroke-linecap":"round"});
      if(s.arrow) {
        const marker=svg("marker",{id:"tip-"+e.id,viewBox:"0 0 10 10",refX:10,refY:5,markerWidth:5,markerHeight:5,orient:"auto"});
        marker.append(svg("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:s.color}));group.append(marker);path.setAttribute("marker-end","url(#tip-"+e.id+")");
      }
      if(isSelected(e.id))group.append(svg("path",{d,fill:"none",stroke:"var(--ui-accent)","stroke-opacity":.55,"stroke-width":s.width+6}));
      const hit=svg("path",{d,class:"hit",fill:"none",stroke:"transparent","stroke-width":Math.max(15,s.width)});hit.dataset.edge=e.id;
      group.append(path,hit);
      if(e.label) { const label=svg("text",{x:(x1+x2)/2,y:(y1+y2)/2-8,"text-anchor":"middle",fill:"var(--ink)",stroke:"var(--canvas)","stroke-width":4,"paint-order":"stroke","font-size":14});label.textContent=e.label;group.append(label); }
      lines.append(group);
    }
  }
  drawEdges();
}

function field(parent,label,value,action,opts={}) {
  const wrapper=node("label","",label), el=node(opts.choices?"select":opts.multiline?"textarea":"input");
  if(opts.choices) for(const [v,t] of opts.choices){const option=node("option","",t);option.value=v;el.append(option);}
  else if(opts.type) el.type=opts.type;
  if(opts.type==="checkbox")el.checked=value;else el.value=value;
  if(opts.multiline)el.rows=3;
  if(opts.min!==undefined){el.min=opts.min;el.max=opts.max;}
  if(!opts.choices && (!opts.type || opts.type==="url")) {
    let started=false;
    el.addEventListener("blur",()=>{started=false;});
    el.addEventListener("input",()=>{
      if(!started){checkpoint();started=true;}
      action(el.value);renderBoard();save();
      if(selected?.kind==="zone")renderFramePicker();
      if(selected?.kind==="style" || selected?.kind==="frameStyle"){
        const [styles,list] = selected.kind==="style" ? [doc.styles,"legend"] : [doc.frameStyles,"frame-legend"];
        const row=$(list).children[styles.findIndex(s=>s.id===selected.id)];
        if(row){row.querySelector("button").textContent=el.value||"Sans nom";row.querySelector("input").setAttribute("aria-label","Afficher : "+el.value);}
      }
    });
  }else el.addEventListener(opts.type==="color"?"input":"change",()=>{ if(opts.type==="number" && !el.checkValidity()){el.value=value;return;}
    if(opts.type==="color")rememberColor(el.value);
    change(()=>action(opts.type==="checkbox"?el.checked:opts.type==="number"?clamp(Number(el.value),opts.min,opts.max):el.value)); });
  wrapper.append(el);if(opts.type==="color")renderColorPalette(wrapper,el,action);parent.append(wrapper);
}
const dashOptions=[["solid","Continu"],["dash","Tirets"],["dot","Points"]];
function action(parent,title,fn) { const b=node("button","",title); b.onclick=fn; parent.append(b); }
function remove() {
  if(selectedIds.size>1){
    change(()=>{
      const ids=new Set(selectedIds);
      doc.nodes=doc.nodes.filter(n=>!ids.has(n.id));
      doc.edges=doc.edges.filter(e=>!ids.has(e.from)&&!ids.has(e.to));
      clearSelection();
    });
    return;
  }
  if(!selected || selected.kind==="style" || selected.kind==="frameStyle")return;
  const {kind,id}=selected; change(()=>{
    if(kind==="card"){doc.nodes=doc.nodes.filter(n=>n.id!==id);doc.edges=doc.edges.filter(e=>e.from!==id&&e.to!==id);}
    if(kind==="zone")doc.zones=doc.zones.filter(z=>z.id!==id);
    if(kind==="edge")doc.edges=doc.edges.filter(e=>e.id!==id);
    clearSelection();
  });
}
function renderFramePicker() {
  const picker=$("frame-picker"), visible=doc.nodes;
  $("frame-picker-label").hidden=!visible.length;
  picker.replaceChildren();
  const placeholder=node("option","","Choisir un élément à modifier…");placeholder.value="";placeholder.disabled=true;picker.append(placeholder);
  visible.forEach((frame,i)=>{
    const label=frame.label.trim();
    const name=!label ? "Élément "+(i+1) : label;
    const option=node("option","",name);option.value=frame.id;picker.append(option);
  });
  picker.value=selectedElement()?.id||"";
}
function renderPanel() {
  renderFramePicker();
  const properties=$("properties"), legendProperties=$("legend-properties"), l=$("legend"), frames=$("frame-legend");properties.replaceChildren();legendProperties.replaceChildren();l.replaceChildren();frames.replaceChildren();
  const p=selected?.kind==="style"||selected?.kind==="frameStyle"?legendProperties:properties;
  const current=selected && {card:doc.nodes,zone:doc.zones,edge:doc.edges,style:doc.styles,frameStyle:doc.frameStyles}[selected.kind].find(o=>o.id===selected.id);
  if(selectedIds.size>1){
    p.append(node("span","kind",`${selectedIds.size} ÉLÉMENTS SÉLECTIONNÉS`));
    field(p,"Style dans la légende","",id=>selectedIds.forEach(elementId=>{const item=byId(elementId);if(item)assignFrameStyle(item,id);}),{choices:[["","Ne pas modifier"],...doc.frameStyles.map(s=>[s.id,s.label||"Sans nom"])]});
    const selectedCards=[...selectedIds].map(byId).filter(Boolean),textCards=selectedCards.filter(item=>item.type==="text");
    if(textCards.length===selectedCards.length&&textCards.length>1){
      p.append(node("span","kind","MISE EN FORME DU TEXTE"));
      const applyText=(key,value)=>textCards.forEach(item=>{item[key]=value;});
      field(p,"Couleur du texte",textCards[0].textColor||"#f7f0e1",value=>applyText("textColor",value),{type:"color"});
      field(p,"Taille du texte",textCards[0].fontSize||16,value=>applyText("fontSize",Number(value)),{type:"number",min:8,max:160});
      field(p,"Justification",textCards[0].textAlign||"center",value=>applyText("textAlign",value),{choices:[["left","À gauche"],["center","Centrée"],["right","À droite"],["justify","Justifiée"]]});
      field(p,"Gras",Boolean(textCards[0].bold),value=>applyText("bold",value),{type:"checkbox"});
      field(p,"Italique",Boolean(textCards[0].italic),value=>applyText("italic",value),{type:"checkbox"});
      field(p,"Souligné",Boolean(textCards[0].underline),value=>applyText("underline",value),{type:"checkbox"});
    }
    action(p,"Supprimer les éléments sélectionnés",remove);
  }else if(!current)p.append(node("p","","Cliquez sur une carte, une zone ou une connexion."));
  else {
    const kind=selected.kind;
    p.append(node("span","kind",(names[current.type]|| ({style:"Style de relation",frameStyle:"Style de cadre"}[kind]||"Connexion")).toUpperCase()));
    const set=(k)=>(v)=>{current[k]=v;};
    field(p,kind==="edge"?"Annotation":"Libellé",current.label,set("label"),{multiline:kind==="card"});
    if(kind==="card"){
      field(p,"Couleur du texte",current.textColor||"#f7f0e1",set("textColor"),{type:"color"});
      field(p,"Taille du texte",current.fontSize||16,set("fontSize"),{type:"number",min:8,max:160});
      field(p,"Justification",current.textAlign||"center",set("textAlign"),{choices:[["left","À gauche"],["center","Centrée"],["right","À droite"],["justify","Justifiée"]]});
      field(p,"Gras",Boolean(current.bold),set("bold"),{type:"checkbox"});
      field(p,"Italique",Boolean(current.italic),set("italic"),{type:"checkbox"});
      field(p,"Souligné",Boolean(current.underline),set("underline"),{type:"checkbox"});
    }
    if(kind==="card")field(p,current.type==="video"?"Adresse vidéo":current.type==="link"?"Adresse article":"Lien externe",current.url||"",set("url"),{type:"url"});
    if(kind==="card" && current.type==="image"){
      field(p,"Légende",current.caption||"",set("caption"),{multiline:true});
      field(p,"Afficher la légende",current.captionVisible!==false,set("captionVisible"),{type:"checkbox"});
    }
    const shared = kind==="card" ? getFrameStyle(current.frameStyle) : null;
    const editFrameLook = kind==="frameStyle" || (kind==="zone" && !shared);
    if(kind==="card"){
      field(p,"Style dans la légende",shared?.id||"",id=>assignFrameStyle(current,id),{choices:[["","Personnalisé"],...doc.frameStyles.map(s=>[s.id,s.label||"Sans nom"])]});
      if(!doc.frameStyles.length)p.append(node("p","","Aucun style de cadre pour le moment. Créez-en un ci-dessous ou dans la légende."));
      if(shared)action(p,"Modifier le style partagé",()=>{selectOne({kind:"frameStyle",id:shared.id});render();});
      else action(p,"Créer un style depuis cet élément",()=>addFrameStyle(current));
    }
    if(kind==="card"||kind==="style"||editFrameLook)field(p,"Couleur",current.color,set("color"),{type:"color"});
    if(kind==="style"||editFrameLook)field(p,"Épaisseur du trait",current.width,set("width"),{type:"number",min:1,max:24});
    if(editFrameLook){
      field(p,"Forme",current.shape,set("shape"),{choices:[["rect","Rectangle"],["ellipse","Ellipse / cercle"]]});
      field(p,"Contour",current.border,set("border"),{choices:dashOptions});
      field(p,"Opacité du fond (%)",current.opacity,set("opacity"),{type:"number",min:0,max:100});
    }
    if(kind==="style"){
      field(p,"Trait",current.dash,set("dash"),{choices:dashOptions});
      field(p,"Tracé",current.curve,set("curve"),{choices:[["curve","Courbe"],["straight","Droit"]]});
      field(p,"Flèche",current.arrow,set("arrow"),{type:"checkbox"});
      action(p,"Utiliser pour les nouvelles connexions",()=>{activeStyle=current.id;renderPanel();});
      if(doc.styles.length>1) action(p,"Supprimer ce style",()=>change(()=>{
        doc.styles=doc.styles.filter(s=>s!==current);
        doc.edges.forEach(e=>{if(e.style===current.id)e.style=doc.styles[0].id;});if(activeStyle===current.id)activeStyle=doc.styles[0].id;clearSelection();
      }));
    }else if(kind==="frameStyle"){
      action(p,"Supprimer ce style",()=>change(()=>{
        for(const n of doc.nodes.filter(n=>n.frameStyle===current.id))n.frameStyle="";
        doc.frameStyles=doc.frameStyles.filter(s=>s!==current);
        if(activeFrameStyle===current.id)activeFrameStyle="";
        clearSelection();
      }));
    }else action(p,"Supprimer",remove);
    if(kind==="edge")field(p,"Style dans la légende",current.style,set("style"),{choices:doc.styles.map(s=>[s.id,s.label||"Sans nom"])});
  }
  for(const s of doc.styles){
    const row=node("div","legend-row"), toggle=node("input");toggle.type="checkbox";toggle.checked=s.visible;toggle.setAttribute("aria-label","Afficher : "+s.label);toggle.onchange=()=>change(()=>{s.visible=toggle.checked;});row.append(toggle);
    const icon=svg("svg",{width:50,height:16,"aria-hidden":"true"});icon.append(svg("path",{d:s.arrow?"M 2 8 H 47 M 42 3 L 48 8 L 42 13":"M 2 8 H 48",fill:"none",stroke:s.color,"stroke-width":Math.min(s.width,7),"stroke-dasharray":dash(s.dash),"stroke-linecap":"round"}));row.append(icon);
    const b=node("button","",s.label||"Sans nom");b.title=s.id===activeStyle?"Style des nouvelles connexions":"Modifier et activer ce style";b.setAttribute("aria-pressed",String(s.id===activeStyle));b.onclick=()=>{activeStyle=s.id;selected={kind:"style",id:s.id};render();focusSelectionPanel();};row.append(b);l.append(row);
  }
  const frame=selectedElement();
  $("frame-style-hint").textContent=frame ? "Cliquez sur un style pour l’appliquer à l’élément sélectionné." : "";
  for(const s of doc.frameStyles){
    const row=node("div","legend-row"), toggle=node("input");toggle.type="checkbox";toggle.checked=s.visible;toggle.setAttribute("aria-label","Afficher : "+s.label);
    toggle.onchange=()=>change(()=>{s.visible=toggle.checked;if(!s.visible&&selected?.kind==="zone"&&doc.zones.some(z=>z.id===selected.id&&z.frameStyle===s.id))selected=null;});
    const icon=node("span","frame-swatch");icon.setAttribute("aria-hidden","true");
    Object.assign(icon.style,{borderColor:s.color,borderStyle:borderStyle[s.border],borderWidth:Math.min(s.width,4)+"px",borderRadius:s.shape==="ellipse"?"50%":"0",backgroundColor:frameFill(s)});
    const b=node("button","",s.label||"Sans nom");b.title=frame?"Appliquer à l’élément sélectionné":"Modifier et activer ce style d’élément";b.setAttribute("aria-pressed",String(s.id===(frame?frame.frameStyle:activeFrameStyle)));
    b.onclick=()=>{
      if(frame){
        if(frame.frameStyle!==s.id)change(()=>assignFrameStyle(frame,s.id));
      }else{activeFrameStyle=s.id;selectOne({kind:"frameStyle",id:s.id});render();focusSelectionPanel();}
    };
    row.append(toggle,icon,b);frames.append(row);
  }
  const custom=$("custom-frame");
  custom.title=frame?"Dissocier le style de l’élément sélectionné":"Créer les nouveaux éléments sans style partagé";
  custom.setAttribute("aria-pressed",String(!(frame?frame.frameStyle:activeFrameStyle)));
}
function focusSelectionPanel(){const panel=$("right-panel");if(panel)panel.scrollIntoView({block:"nearest"});}
function addFrameStyle(element) {
  change(()=>{
    const s={id:uid(),label:element?.label||"Nouveau style d’élément",...copyFrameLook(element||frameLook(colors[doc.frameStyles.length%colors.length])),visible:true};
    doc.frameStyles.push(s);if(element)element.frameStyle=s.id;
    activeFrameStyle=s.id;selectOne({kind:"frameStyle",id:s.id});
  });
}
function layerOf(o){
  const index=doc.frameStyles.findIndex(s=>s.id===o.frameStyle);
  return index<0?0:index+1;
}
function render3DOld(){
  $("scene-3d")?.remove();$("lines-3d")?.remove();scene.className="view-3d";scene.style.transform="none";zones.hidden=true;cards.hidden=true;lines.hidden=true;lines.style.display="none";
  const space=node("div","");space.id="scene-3d";
  const all=[...doc.nodes,...doc.zones];
  const minX=all.length?Math.min(...all.map(o=>o.x)):0,minY=all.length?Math.min(...all.map(o=>o.y)):0;
  const maxX=all.length?Math.max(...all.map(o=>o.x+o.w)):800,maxY=all.length?Math.max(...all.map(o=>o.y+(o.h||90))):500;
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  Object.assign(space.style,{left:(board.clientWidth/2)+"px",top:(board.clientHeight/2)+"px",transformOrigin:"0 0",transformStyle:"preserve-3d",transform:`translate3d(${camera.x}px,${camera.y}px,0) rotateX(${camera.pitch}deg) rotateY(${camera.yaw}deg) scale(${camera.zoom})`});
  const depth=130,sizes=new Map();
  for(const z of doc.zones){
    const level=layerOf(z),el=node("div","zone-3d",z.label);el.style.cssText=`position:absolute;left:${z.x-cx}px;top:${z.y-cy}px;width:${z.w}px;height:${z.h}px;transform:translateZ(${level*depth}px);border:${z.width}px ${borderStyle[z.border]} ${z.color};background:${frameFill(z)};border-radius:${z.shape==="ellipse"?"50%":"0"};opacity:.55;display:flex;justify-content:center;align-items:flex-start;padding:8px;color:var(--ink);font:500 13px var(--mono);pointer-events:none;`;space.append(el);
  }
  for(const o of doc.nodes){
    const el=node("article","card-3d");el.style.setProperty("--accent",o.color);el.style.left=(o.x-cx)+"px";el.style.top=(o.y-cy)+"px";el.style.width=o.w+"px";el.style.transform=`translateZ(${layerOf(o)*depth}px)`;
    const shared=getFrameStyle(o.frameStyle);if(shared)Object.assign(el.style,{borderColor:shared.color,borderStyle:borderStyle[shared.border],borderWidth:shared.width+"px",borderRadius:shared.shape==="ellipse"?"50%":"0",backgroundColor:frameFill(shared)});
    el.append((()=>{const text=node("strong","",o.label);paintTextStyle(text,o);return text;})());
    if(o.type==="image"&&/^data:image\/[\w.+-]+;base64,[a-z0-9+/=]+$/i.test(o.src)){const img=node("img");img.alt=o.label;img.src=o.src;el.append(img);}
    space.append(el);sizes.set(o.id,{x:o.x-cx+o.w/2,y:o.y-cy+45,z:layerOf(o)*depth});
  }
  const overlay=svg("svg",{id:"lines-3d"}),perspective=1200,rad=n=>n*Math.PI/180;
  const project=(x,y,z)=>{const yaw=rad(camera.yaw),pitch=rad(camera.pitch),x1=Math.cos(yaw)*x+Math.sin(yaw)*z,z1=-Math.sin(yaw)*x+Math.cos(yaw)*z,y1=Math.cos(pitch)*y-Math.sin(pitch)*z1,z2=Math.sin(pitch)*y+Math.cos(pitch)*z1,p=perspective/(perspective-z2);return {x:board.clientWidth/2+camera.x+x1*p*camera.zoom,y:board.clientHeight/2+camera.y+y1*p*camera.zoom};};
  for(const e of doc.edges){
    const s=getStyle(e.style),a=sizes.get(e.from),b=sizes.get(e.to);if(!s?.visible||!a||!b)continue;
    const p1=project(a.x,a.y,a.z),p2=project(b.x,b.y,b.z),dx=p2.x-p1.x,dy=p2.y-p1.y,curve=s.curve==="curve",d=curve?`M ${p1.x} ${p1.y} C ${p1.x+dx*.5} ${p1.y} ${p2.x-dx*.5} ${p2.y} ${p2.x} ${p2.y}`:`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
    const group=svg("g",{}),path=svg("path",{d,fill:"none",stroke:s.color,"stroke-width":s.width,"stroke-dasharray":dash(s.dash),"stroke-linecap":"round"});
    if(s.arrow){const marker=svg("marker",{id:"tip-3d-"+e.id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto"});marker.append(svg("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:s.color}));path.setAttribute("marker-end","url(#tip-3d-"+e.id+")");overlay.append(marker);}
    group.append(path);if(e.label){const label=svg("text",{x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2-8,"text-anchor":"middle",fill:"var(--ink)",stroke:"var(--canvas)","stroke-width":4,"paint-order":"stroke","font-size":14});label.textContent=e.label;group.append(label);}overlay.append(group);
  }
  scene.append(space);board.append(overlay);$("scale").textContent=Math.round(camera.zoom*100)+" %";
}
function render3DProjected(){
  $("scene-3d")?.remove();$("lines-3d")?.remove();scene.className="view-3d";scene.style.transform="none";zones.hidden=true;cards.hidden=true;lines.hidden=true;lines.style.display="none";
  const space=node("div","");space.id="scene-3d";
  const all=[...doc.nodes,...doc.zones];
  const minX=all.length?Math.min(...all.map(o=>o.x)):0,minY=all.length?Math.min(...all.map(o=>o.y)):0;
  const maxX=all.length?Math.max(...all.map(o=>o.x+o.w)):800,maxY=all.length?Math.max(...all.map(o=>o.y+(o.h||90))):500;
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2,depth=130,perspective=1200,rad=n=>n*Math.PI/180;
  const project=(x,y,z)=>{const yaw=rad(camera.yaw),pitch=rad(camera.pitch),x1=Math.cos(yaw)*x+Math.sin(yaw)*z,z1=-Math.sin(yaw)*x+Math.cos(yaw)*z,y1=Math.cos(pitch)*y-Math.sin(pitch)*z1,z2=Math.sin(pitch)*y+Math.cos(pitch)*z1,p=perspective/(perspective-z2);return {x:board.clientWidth/2+camera.x+x1*p*camera.zoom,y:board.clientHeight/2+camera.y+y1*p*camera.zoom,scale:p*camera.zoom};};
  Object.assign(space.style,{left:"0",top:"0",width:"100%",height:"100%",transform:"none",transformStyle:"flat"});
  const sizes=new Map();
  for(const z of doc.zones){
    const level=layerOf(z),p=project(z.x+z.w/2-cx,z.y+(z.h||90)/2-cy,level*depth),el=node("div","zone-3d",z.label);el.style.cssText=`position:absolute;left:${p.x}px;top:${p.y}px;width:${z.w*p.scale}px;height:${(z.h||90)*p.scale}px;transform:translate(-50%,-50%);border:${Math.max(1,z.width*p.scale)}px ${borderStyle[z.border]} ${z.color};background:${frameFill(z)};border-radius:${z.shape==="ellipse"?"50%":"0"};opacity:.55;display:flex;justify-content:center;align-items:flex-start;padding:${8*p.scale}px;color:var(--ink);font:500 ${Math.max(9,13*p.scale)}px var(--mono);pointer-events:none;`;space.append(el);
  }
  for(const o of doc.nodes){
    const level=layerOf(o),p=project(o.x+o.w/2-cx,o.y+45-cy,level*depth),width=o.w*p.scale,height=90*p.scale,el=node("article","card-3d");el.style.setProperty("--accent",o.color);el.style.left=p.x+"px";el.style.top=p.y+"px";el.style.width=width+"px";el.style.minHeight=height+"px";el.style.transform="translate(-50%,-50%)";el.style.padding=12*p.scale+"px "+14*p.scale+"px";el.style.fontSize=Math.max(9,16*p.scale)+"px";
    const shared=getFrameStyle(o.frameStyle);if(shared)Object.assign(el.style,{borderColor:shared.color,borderStyle:borderStyle[shared.border],borderWidth:Math.max(1,shared.width*p.scale)+"px",borderRadius:shared.shape==="ellipse"?"50%":"0",backgroundColor:frameFill(shared)});
    el.append((()=>{const text=node("strong","",o.label);paintTextStyle(text,o);return text;})());
    if(o.type==="image"&&/^data:image\/[\w.+-]+;base64,[a-z0-9+/=]+$/i.test(o.src)){const img=node("img");img.alt=o.label;img.src=o.src;el.append(img);}
    space.append(el);sizes.set(o.id,{x:p.x,y:p.y,w:width,h:height});
  }
  const overlay=svg("svg",{id:"lines-3d"});
  const anchor=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,scale=Math.max(Math.abs(dx)/(a.w/2||1),Math.abs(dy)/(a.h/2||1),.0001);return {x:a.x+dx/scale,y:a.y+dy/scale};};
  for(const e of doc.edges){
    const s=getStyle(e.style),a=sizes.get(e.from),b=sizes.get(e.to);if(!s?.visible||!a||!b)continue;
    const p1=anchor(a,b),p2=anchor(b,a),dx=p2.x-p1.x,dy=p2.y-p1.y,curve=s.curve==="curve",d=curve?`M ${p1.x} ${p1.y} C ${p1.x+dx*.5} ${p1.y} ${p2.x-dx*.5} ${p2.y} ${p2.x} ${p2.y}`:`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
    const group=svg("g",{}),path=svg("path",{d,fill:"none",stroke:s.color,"stroke-width":Math.max(2,s.width),"stroke-dasharray":dash(s.dash),"stroke-linecap":"round"});
    if(s.arrow){const marker=svg("marker",{id:"tip-3d-"+e.id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto"});marker.append(svg("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:s.color}));path.setAttribute("marker-end","url(#tip-3d-"+e.id+")");overlay.append(marker);}
    group.append(path);if(e.label){const label=svg("text",{x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2-8,"text-anchor":"middle",fill:"var(--ink)",stroke:"var(--canvas)","stroke-width":4,"paint-order":"stroke","font-size":14});label.textContent=e.label;group.append(label);}overlay.append(group);
  }
  scene.append(space);board.append(overlay);$("scale").textContent=Math.round(camera.zoom*100)+" %";
}
function render3D(){
  $("scene-3d")?.remove();$("lines-3d")?.remove();scene.className="view-3d";scene.style.transform="none";zones.hidden=true;cards.hidden=true;lines.hidden=true;lines.style.display="none";
  const space=node("div","");space.id="scene-3d";
  const all=[...doc.nodes,...doc.zones];
  const minX=all.length?Math.min(...all.map(o=>o.x)):0,minY=all.length?Math.min(...all.map(o=>o.y)):0;
  const maxX=all.length?Math.max(...all.map(o=>o.x+o.w)):800,maxY=all.length?Math.max(...all.map(o=>o.y+(o.h||90))):500;
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2,depth=130,sizes3d=new Map();
  Object.assign(space.style,{left:(board.clientWidth/2)+"px",top:(board.clientHeight/2)+"px",width:"0",height:"0",transformOrigin:"0 0",transformStyle:"preserve-3d",transform:`translate3d(${camera.x}px,${camera.y}px,0) rotateX(${camera.pitch}deg) rotateY(${camera.yaw}deg) scale(${camera.zoom})`});
  const overlay=svg("svg",{id:"lines-3d"});
  const line=(a,b,s,e)=>{const dx=b.x-a.x,dy=b.y-a.y,horizontal=Math.abs(dx)>=Math.abs(dy),c1=horizontal?{x:a.x+dx*.5,y:a.y}:{x:a.x,y:a.y+dy*.5},c2=horizontal?{x:b.x-dx*.5,y:b.y}:{x:b.x,y:b.y-dy*.5},steps=s.curve==="curve"?32:1,points=[];for(let i=0;i<=steps;i++){const t=i/steps,u=1-t;points.push({x:u**3*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t**3*b.x,y:u**3*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t**3*b.y});}const path=svg("path",{d:points.map((p,i)=>(i?"L":"M")+" "+p.x+" "+p.y).join(" "),fill:"none",stroke:s.color,"stroke-width":Math.max(2,s.width),"stroke-dasharray":dash(s.dash),"stroke-linecap":"round","stroke-linejoin":"round"});if(s.arrow){const marker=svg("marker",{id:"tip-3d-"+e.id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto"});marker.append(svg("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:s.color}));path.setAttribute("marker-end","url(#tip-3d-"+e.id+")");overlay.append(marker);}overlay.append(path);if(e.label){const label=svg("text",{x:(a.x+b.x)/2,y:(a.y+b.y)/2-10,"text-anchor":"middle",fill:"var(--ink)",stroke:"var(--canvas)","stroke-width":4,"paint-order":"stroke","font-size":14});label.textContent=e.label;overlay.append(label);}};
  for(const z of doc.zones){const level=layerOf(z),el=node("div","zone-3d",z.label);el.style.cssText=`position:absolute;left:${z.x-cx}px;top:${z.y-cy}px;width:${z.w}px;height:${z.h}px;transform:translateZ(${level*depth}px);border:${z.width}px ${borderStyle[z.border]} ${z.color};background:${frameFill(z)};border-radius:${z.shape==="ellipse"?"50%":"0"};opacity:.55;display:flex;justify-content:center;align-items:flex-start;padding:8px;color:var(--ink);font:500 13px var(--mono);pointer-events:none;`;space.append(el);}
  for(const o of doc.nodes){const level=layerOf(o),el=node("article","card-3d");el.style.setProperty("--accent",o.color);el.style.left=(o.x-cx)+"px";el.style.top=(o.y-cy)+"px";el.style.width=o.w+"px";el.style.minHeight="90px";el.style.transform=`translateZ(${level*depth}px)`;const shared=getFrameStyle(o.frameStyle);if(shared)Object.assign(el.style,{borderColor:shared.color,borderStyle:borderStyle[shared.border],borderWidth:shared.width+"px",borderRadius:shared.shape==="ellipse"?"50%":"0",backgroundColor:frameFill(shared)});const text=node("strong","",o.label);paintTextStyle(text,o);el.append(node("span","card-back"),node("span","card-side card-top"),node("span","card-side card-bottom"),node("span","card-side card-left"),node("span","card-side card-right"),text);if(o.type==="image"&&/^data:image\/[\w.+-]+;base64,[a-z0-9+/=]+$/i.test(o.src)){const img=node("img");img.alt=o.label;img.src=o.src;el.append(img);}space.append(el);const width=el.offsetWidth||o.w,height=el.offsetHeight||90;sizes3d.set(o.id,{x:o.x-cx+width/2,y:o.y-cy+height/2,z:level*depth,w:width,h:height});}
  scene.append(space);const boardRect=board.getBoundingClientRect(),cardElements=[...space.querySelectorAll(".card-3d")];for(const [index,o] of doc.nodes.entries()){const el=cardElements[index];if(el){const rect=el.getBoundingClientRect();sizes3d.get(o.id).x=rect.left-boardRect.left+rect.width/2;sizes3d.get(o.id).y=rect.top-boardRect.top+rect.height/2;sizes3d.get(o.id).w=rect.width;sizes3d.get(o.id).h=rect.height;}}
  for(const e of doc.edges){const s=getStyle(e.style),a=sizes3d.get(e.from),b=sizes3d.get(e.to);if(!s?.visible||!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,sa=Math.max(Math.abs(dx)/(a.w/2||1),Math.abs(dy)/(a.h/2||1),.0001),sb=Math.max(Math.abs(dx)/(b.w/2||1),Math.abs(dy)/(b.h/2||1),.0001);line({x:a.x+dx/sa,y:a.y+dy/sa},{x:b.x-dx/sb,y:b.y-dy/sb},s,e);}
  board.append(overlay);$("scale").textContent=Math.round(camera.zoom*100)+" %";
}
function transform(){
  if(mode==="3d"){lines.hidden=true;lines.style.display="none";render3D();return;}
  lines.hidden=false;lines.style.display="";
  $("lines-3d")?.remove();
  scene.className="";zones.hidden=false;cards.hidden=false;lines.hidden=false;$("scene-3d")?.remove();scene.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.z})`;$("scale").textContent=Math.round(view.z*100)+" %";
}
function render(){
  $("title").value=doc.title;
  $("background-color").value=doc.background;
  renderBackgroundPalette();
  board.style.backgroundColor=doc.background;
  board.style.backgroundImage=doc.backgroundImage?`url("${doc.backgroundImage}")`:"";
  board.style.backgroundSize=doc.backgroundImage?"cover":"";
  board.classList.toggle("view-3d",mode==="3d");document.querySelector("aside").classList.toggle("locked-3d",mode==="3d");
  if(mode==="3d")render3D();else renderBoard();renderPanel();transform();
}
function setTool(t){tool=t;from=null;board.dataset.tool=t;document.querySelectorAll("[data-tool]:not(#board)").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tool===t)));if(mode==="2d")renderBoard();}
function setMode(next){
  mode=next;gesture=null;from=null;view={x:0,y:0,z:1};camera={yaw:-24,pitch:18,zoom:1,x:0,y:0};
  $("view-2d").setAttribute("aria-pressed",String(mode==="2d"));$("view-3d").setAttribute("aria-pressed",String(mode==="3d"));
  render();if(mode==="2d")fit();
}
function point(e){const r=board.getBoundingClientRect();return {x:(e.clientX-r.left-view.x)/view.z,y:(e.clientY-r.top-view.y)/view.z};}
function screenPoint(e){const r=board.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
function updateMarquee(g,p){
  const box=$("selection-marquee"),x=Math.min(g.screen.x,p.screenX),y=Math.min(g.screen.y,p.screenY),w=Math.abs(p.screenX-g.screen.x),h=Math.abs(p.screenY-g.screen.y);
  Object.assign(box.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});box.hidden=false;
}
function zoom(f,x=board.clientWidth/2,y=board.clientHeight/2){const z=clamp(view.z*f,.12,3),ratio=z/view.z;view={x:x-(x-view.x)*ratio,y:y-(y-view.y)*ratio,z};transform();}
function fit(){
  if(mode==="3d"){camera={yaw:-24,pitch:18,zoom:1,x:0,y:0};render3D();return;}
  const all=[...doc.nodes,...doc.zones];if(!all.length){view={x:42,y:100,z:1};transform();return;}
  const x=Math.min(...all.map(o=>o.x)),y=Math.min(...all.map(o=>o.y));
  const w=Math.max(...all.map(o=>o.x+o.w))-x,h=Math.max(...all.map(o=>o.y+(o.h||[...cards.children].find(el=>el.dataset.card===o.id)?.offsetHeight||90)))-y;
  const z=clamp(Math.min((board.clientWidth-44)/w,(board.clientHeight-175)/h,1.15),.12,1.15);
  view={z,x:(board.clientWidth-w*z)/2-x*z,y:Math.max(95,(board.clientHeight-h*z)/2)-y*z};transform();
}

window.addEventListener("pointerdown",e=>{
  if(mode!=="3d"||![0,2].includes(e.button)||!e.target.closest("#board")||e.target.closest("nav,#zoom,a,button,iframe")||gesture)return;
  e.preventDefault();e.stopPropagation();
  const pan=e.button===2||e.shiftKey;gesture={type:pan?"pan3d":"orbit",cx:e.clientX,cy:e.clientY,x:camera.x,y:camera.y,yaw:camera.yaw,pitch:camera.pitch,pointer:e.pointerId};board.setPointerCapture?.(e.pointerId);
},true);
window.addEventListener("pointermove",e=>{
  if(mode!=="3d"||!gesture||![("orbit"),("pan3d")].includes(gesture.type))return;
  if(gesture.pointer!==e.pointerId&&!(e.buttons&2))return;
  if(gesture.type==="pan3d"){camera.x=gesture.x+e.clientX-gesture.cx;camera.y=gesture.y+e.clientY-gesture.cy;}
  else{camera.yaw=gesture.yaw+(e.clientX-gesture.cx)*.35;camera.pitch=clamp(gesture.pitch-(e.clientY-gesture.cy)*.35,-75,75);}
  render3D();
},true);
window.addEventListener("pointerup",e=>{
  if(mode!=="3d"||!gesture||![("orbit"),("pan3d")].includes(gesture.type))return;
  if(gesture.pointer===e.pointerId||e.button===2){gesture=null;render3D();}
},true);
window.addEventListener("pointercancel",e=>{
  if(mode==="3d"&&gesture&&[("orbit"),("pan3d")].includes(gesture.type)){gesture=null;render3D();}
},true);
window.addEventListener("contextmenu",e=>{if(mode==="3d"&&e.target.closest("#board"))e.preventDefault();},true);
board.addEventListener("pointerdown",(e)=>{
  if(e.target.closest("nav,#zoom,a,button,iframe") || (e.button!==0&&e.button!==1&&e.button!==2) || gesture)return;
  e.preventDefault();board.focus({preventScroll:true});
  if(mode==="3d"){
    const pan=e.button===2||e.shiftKey,orbit=e.button===0&&!e.shiftKey;if(!pan&&!orbit)return;
    gesture={type:pan?"pan3d":"orbit",cx:e.clientX,cy:e.clientY,x:camera.x,y:camera.y,yaw:camera.yaw,pitch:camera.pitch,pointer:e.pointerId};board.setPointerCapture(e.pointerId);return;
  }
  const p=point(e), cardEl=e.target.closest("[data-card]"), zoneEl=e.target.closest("[data-zone]"), edgeEl=e.target.closest("[data-edge]");
  if(tool==="pan"||e.button===1)gesture={type:"pan",p,x:view.x,y:view.y,cx:e.clientX,cy:e.clientY};
  else if(tool==="zone")gesture={type:"zone",p,draft:{id:uid(),type:"zone",label:"Groupe",x:p.x,y:p.y,w:1,h:1,...frameLook(),frameStyle:activeFrameStyle}};
  else if(tool==="edge"){
    if(!cardEl)return;
    if(!from){from=cardEl.dataset.card;$("hint").textContent="Cliquez sur la carte d’arrivée.";renderBoard();}
    else if(from!==cardEl.dataset.card){
      const id=uid(), start=from;setTool("select");
      change(()=>{const s=getStyle(activeStyle)||doc.styles[0];s.visible=true;doc.edges.push({id,from:start,to:cardEl.dataset.card,style:s.id,label:""});selectOne({kind:"edge",id});});
    }
    return;
  }else if(tool!=="select"){
    const o=card(tool,uid(),p.x,p.y,{text:"Nouveau texte",link:"Nouvel article",video:"Nouvelle vidéo"}[tool]);o.frameStyle=activeFrameStyle;setTool("select");
    change(()=>{doc.nodes.push(o);selectOne({kind:"card",id:o.id});});$("properties").querySelector("textarea")?.focus();return;
  }else{
    if(!cardEl&&!zoneEl&&!edgeEl){
      const screen=screenPoint(e);clearSelection();gesture={type:"marquee",p,screen};
      gesture.pointer=e.pointerId;board.setPointerCapture(e.pointerId);renderPanel();return;
    }
    const o=cardEl?byId(cardEl.dataset.card):zoneEl&&!edgeEl?doc.zones.find(z=>z.id===zoneEl.dataset.zone):null;
    if(cardEl&&selectedIds.size>1&&selectedIds.has(cardEl.dataset.card)){
      gesture={type:"multiMove",p,items:[...selectedIds].map(id=>byId(id)).filter(Boolean),original:new Map([...selectedIds].map(id=>[id,{...byId(id)}])),before:JSON.stringify(doc)};
    }else if(o){selectOne({kind:cardEl?"card":"zone",id:o.id});}
    else if(edgeEl)selectOne({kind:"edge",id:edgeEl.dataset.edge});
    if(selected?.kind==="zone")$("properties").closest("details").open=true;
    if(o&&!gesture)gesture={type:e.target.closest(".handle")?"resize":"move",p,o,original:{...o},before:JSON.stringify(doc)};
    renderBoard();renderPanel();
  }
  if(gesture){gesture.pointer=e.pointerId;board.setPointerCapture(e.pointerId);}
});
board.addEventListener("pointermove",(e)=>{
  if(!gesture||gesture.pointer!==e.pointerId)return;
  const g=gesture,p=point(e),dx=Math.round(p.x-g.p.x),dy=Math.round(p.y-g.p.y);
  if(g.type==="orbit"){
    camera.yaw=g.yaw+(e.clientX-g.cx)*.35;camera.pitch=clamp(g.pitch-(e.clientY-g.cy)*.35,-75,75);render3D();return;
  }
  if(g.type==="pan3d"){
    camera.x=g.x+(e.clientX-g.cx);camera.y=g.y+(e.clientY-g.cy);render3D();return;
  }
  if(g.type==="pan"){view.x=g.x+e.clientX-g.cx;view.y=g.y+e.clientY-g.cy;transform();return;}
  if(g.type==="marquee"){const screen=screenPoint(e);updateMarquee(g,{screenX:screen.x,screenY:screen.y});return;}
  if(g.type==="multiMove"){
    g.items.forEach(item=>{const original=g.original.get(item.id);item.x=original.x+dx;item.y=original.y+dy;});
    renderBoard();return;
  }
  if(g.draft){Object.assign(g.draft,{x:Math.min(p.x,g.p.x),y:Math.min(p.y,g.p.y),w:Math.abs(dx),h:Math.abs(dy)});}
  else if(g.type==="resize"){g.o.w=Math.max(90,g.original.w+dx);if(g.o.h)g.o.h=Math.max(40,g.original.h+dy);}
  else {g.o.x=g.original.x+dx;g.o.y=g.original.y+dy;}
  renderBoard();
});
function end(e){
  if(!gesture||gesture.pointer!==e.pointerId)return;
  const g=gesture;gesture=null;
  if(g.type==="orbit"||g.type==="pan3d"){render3D();return;}
  if(g.type==="marquee"){
    $("selection-marquee").hidden=true;
    if(e.type!=="pointercancel"){
      const endPoint=point(e),x1=Math.min(g.p.x,endPoint.x),y1=Math.min(g.p.y,endPoint.y),x2=Math.max(g.p.x,endPoint.x),y2=Math.max(g.p.y,endPoint.y);
      const ids=doc.nodes.filter(item=>item.x<x2&&item.x+item.w>x1&&item.y<(y2)&&item.y+90>y1).map(item=>item.id);
      if(ids.length) { selected={kind:"card",id:ids[0]};selectedIds=new Set(ids); }
      else clearSelection();
    }else clearSelection();
    renderBoard();renderPanel();return;
  }
  if(e.type==="pointercancel"){
    if(g.type==="multiMove")g.items.forEach(item=>Object.assign(item,g.original.get(item.id)));
    else if(g.original)Object.assign(g.o,g.original);
  }
  else if(g.draft && g.draft.w>=60 && g.draft.h>=30){
    setTool("select");
    $("properties").closest("details").open=true;
    change(()=>{const s=getFrameStyle(g.draft.frameStyle);if(s)s.visible=true;doc.zones.push(g.draft);selected={kind:"zone",id:g.draft.id};});return;
  }else if(g.before && g.before!==JSON.stringify(doc)){checkpoint(g.before);save();}
  renderBoard();renderPanel();
}
board.addEventListener("pointerup",end);board.addEventListener("pointercancel",end);
board.addEventListener("mousedown",e=>{
  if(mode!=="3d"||e.target.closest("nav,#zoom,a,button,iframe")||gesture)return;
  const pan=e.button===2||e.shiftKey,orbit=e.button===0&&!e.shiftKey;if(!pan&&!orbit)return;
  e.preventDefault();mouse3d={type:pan?"pan3d":"orbit",cx:e.clientX,cy:e.clientY,x:camera.x,y:camera.y,yaw:camera.yaw,pitch:camera.pitch};
});
document.addEventListener("mousemove",e=>{
  if(!mouse3d||mode!=="3d")return;
  if(mouse3d.type==="pan3d"){camera.x=mouse3d.x+e.clientX-mouse3d.cx;camera.y=mouse3d.y+e.clientY-mouse3d.cy;}
  else{camera.yaw=mouse3d.yaw+(e.clientX-mouse3d.cx)*.35;camera.pitch=clamp(mouse3d.pitch-(e.clientY-mouse3d.cy)*.35,-75,75);}
  render3D();
});
document.addEventListener("mouseup",()=>{mouse3d=null;});
board.addEventListener("contextmenu",e=>{if(mode==="3d")e.preventDefault();});
board.addEventListener("wheel",e=>{if(e.target.closest("dialog"))return;e.preventDefault();if(gesture)return;const r=board.getBoundingClientRect(),f=e.deltaMode===1?16:e.deltaMode===2?board.clientHeight:1;if(mode==="3d"){camera.zoom=clamp(camera.zoom*Math.exp(-e.deltaY*f*.002),.45,2.4);render3D();}else if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*f*.007),e.clientX-r.left,e.clientY-r.top);else{view.x-=e.deltaX*f;view.y-=e.deltaY*f;transform();}},{passive:false});
board.addEventListener("click",e=>{
  const play=e.target.closest("[data-play]");if(!play)return;
  const url=videoEmbed(safeUrl(byId(play.dataset.play)?.url)); if(!url)return;
  const dialog=node("dialog"), frame=node("iframe");frame.title="Vidéo YouTube";frame.width="640";frame.height="360";frame.style.maxWidth="80vw";frame.src=url;frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";
  action(dialog,"Fermer",()=>dialog.close());dialog.append(node("br"),frame);document.body.append(dialog);
  dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();
});
function images(files,p){
  const list=[...files].filter(f=>f.type.startsWith("image/"));
  if(!list.length){$("status").textContent="Aucune image compatible.";return;}
  Promise.all(list.map(f=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f);}))).then(sources=>change(()=>{
    sources.forEach((src,i)=>{const o=card("image",uid(),p.x+i*28,p.y+i*28,list[i].name);o.src=src;o.frameStyle=activeFrameStyle;doc.nodes.push(o);selected={kind:"card",id:o.id};});
  })).catch(()=>{$("status").textContent="Impossible de lire une image.";});
}
board.ondragover=e=>e.preventDefault();board.ondrop=e=>{e.preventDefault();images(e.dataTransfer.files,point(e));};
$("image").onclick=()=>$("image-file").click();
$("image-file").onchange=e=>{const r=board.getBoundingClientRect();images(e.target.files,point({clientX:r.left+r.width*.4,clientY:r.top+r.height*.4}));e.target.value="";};
$("import").onclick=()=>$("json-file").click();
$("json-file").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";if(!file)return;
  try { const imported=validate(migrate(JSON.parse(await file.text())));change(()=>{doc=imported;clearSelection();activeStyle=doc.styles[0].id;activeFrameStyle="";});setTool("select");fit(); }
  catch { $("status").textContent="Import impossible : choisissez un JSON exporté depuis Atlas."; }
};
function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:"application/json"})),a=node("a");
  a.href=url;a.download=(doc.title.replace(/[\\/:*?"<>|]/g,"-").trim()||"atlas")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("export").onclick=download;
$("blank").onclick=()=>{if(confirm("Créer une carte vide ? Pensez à exporter la carte actuelle pour la conserver.")){change(()=>{doc=blank();selected=null;activeStyle=doc.styles[0].id;activeFrameStyle="";});setTool("select");fit();}};
let editingTitle=false;
$("title").onblur=()=>{editingTitle=false;};
$("title").oninput=e=>{if(!editingTitle){checkpoint();editingTitle=true;}doc.title=e.target.value;save();};
$("background-color").oninput=e=>{if(!/^#[0-9a-f]{6}$/i.test(e.target.value))return;rememberColor(e.target.value);checkpoint();doc.background=e.target.value;board.style.backgroundColor=doc.background;save();renderBackgroundPalette();};
$("background-color").onpointerdown=e=>{if(typeof e.currentTarget.showPicker==="function"){try{e.preventDefault();e.currentTarget.showPicker();}catch{}}};
$("background-image").onclick=()=>$("background-image-file").click();
$("background-image-file").onchange=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>change(()=>{doc.backgroundImage=reader.result;});reader.readAsDataURL(file);e.target.value="";};
$("clear-background-image").onclick=()=>change(()=>{doc.backgroundImage="";});
$("add-style").onclick=()=>change(()=>{const s=style(uid(),"Nouvelle relation",colors[doc.styles.length%colors.length]);doc.styles.push(s);activeStyle=s.id;selected={kind:"style",id:s.id};});
$("add-frame-style").onclick=()=>addFrameStyle();
$("frame-picker").onchange=(e)=>{
  const id=e.target.value;
  if(doc.nodes.some(n=>n.id===id)){setTool("select");selected={kind:"card",id};render();}
};
$("custom-frame").onclick=()=>{
  const frame=selectedElement();
  if(frame){if(frame.frameStyle)change(()=>assignFrameStyle(frame,""));}
  else{activeFrameStyle="";renderPanel();}
};
$("toolbar").onclick=e=>{const button=e.target.closest("button");if(button?.dataset.tool)setTool(button.dataset.tool);};
$("map-toggle").onclick=()=>{const panel=$("map-panel");panel.hidden=!panel.hidden;$("map-toggle").setAttribute("aria-pressed",String(!panel.hidden));};
$("view-2d").onclick=()=>setMode("2d");$("view-3d").onclick=()=>setMode("3d");
$("in").onclick=()=>zoom(1.2);$("out").onclick=()=>zoom(1/1.2);$("fit").onclick=fit;
let clipboard = null;
function copySelection(){
  const ids=selectedIds.size?[...selectedIds]:(selected?.kind==="card"||selected?.kind==="zone"?[selected.id]:[]);
  const nodes=doc.nodes.filter(o=>ids.includes(o.id));
  const zones=doc.zones.filter(o=>ids.includes(o.id));
  if(!nodes.length&&!zones.length)return;
  clipboard={nodes:JSON.parse(JSON.stringify(nodes)),zones:JSON.parse(JSON.stringify(zones)),edges:doc.edges.filter(e=>nodes.some(o=>o.id===e.from)&&nodes.some(o=>o.id===e.to)).map(e=>JSON.parse(JSON.stringify(e)))};
  $("status").textContent=`${nodes.length+zones.length} élément${nodes.length+zones.length>1?"s":""} copié${nodes.length+zones.length>1?"s":""}`;
}
function pasteSelection(){
  if(!clipboard)return;
  change(()=>{
    const ids=new Map(),offset=32;
    const nodes=clipboard.nodes.map(o=>{const copy={...o,id:uid(),x:o.x+offset,y:o.y+offset};ids.set(o.id,copy.id);return copy;});
    const zones=clipboard.zones.map(o=>({...o,id:uid(),x:o.x+offset,y:o.y+offset}));
    const edges=clipboard.edges.map(e=>({...e,id:uid(),from:ids.get(e.from),to:ids.get(e.to)}));
    doc.nodes.push(...nodes);doc.zones.push(...zones);doc.edges.push(...edges);
    selectedIds=new Set(nodes.map(o=>o.id));
    selected=nodes.length?{kind:"card",id:nodes[0].id}:zones.length?{kind:"zone",id:zones[0].id}:null;
  });
}
document.addEventListener("keydown",e=>{
  if(document.querySelector("dialog[open]")||gesture)return;
  const k=e.key.toLowerCase(),command=e.ctrlKey||e.metaKey;
  if(command&&k==="s"){e.preventDefault();download();return;}
  if(command&&k==="c"){e.preventDefault();copySelection();return;}
  if(command&&k==="v"){e.preventDefault();pasteSelection();return;}
  if(e.target.closest("input,textarea,select"))return;
  if(command&&(k==="z"||k==="y")){e.preventDefault();history(k==="z"&&!e.shiftKey);}
  if(k==="escape"){setTool("select");clearSelection();render();}
  if((k==="delete"||k==="backspace")&&selected){e.preventDefault();remove();}
});
render();setTool("select");fit();
