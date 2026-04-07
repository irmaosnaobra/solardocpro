"use client";
import { useState, useCallback, useMemo, useEffect } from "react";

/* ══ SUPABASE ══ */
const SUPA_URL = "https://lnmcntclryceceplidvs.supabase.co";
const SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxubWNudGNscnljZWNlcGxpZHZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1Mjk2MjAsImV4cCI6MjA5MTEwNTYyMH0.TIFKinqap0NaYZb79aw3Ts-qyuxVzDwa_wejgrgW4Oc";
let DEMO = false;

const supa = {
  h: (t) => ({ "Content-Type": "application/json", apikey: SUPA_KEY, Authorization: "Bearer " + (t || SUPA_KEY) }),
  async auth(a, b) { const r = await fetch(SUPA_URL + "/auth/v1/" + a, { method: "POST", headers: { "Content-Type": "application/json", apikey: SUPA_KEY }, body: JSON.stringify(b) }); return r.json(); },
  async sel(t, tk, f) { const r = await fetch(SUPA_URL + "/rest/v1/" + t + (f ? "?" + f : ""), { headers: { ...supa.h(tk), Prefer: "return=representation" } }); return r.json(); },
  async ins(t, d, tk) { const r = await fetch(SUPA_URL + "/rest/v1/" + t, { method: "POST", headers: { ...supa.h(tk), Prefer: "return=representation" }, body: JSON.stringify(d) }); return r.json(); },
  async upd(t, id, d, tk) { const r = await fetch(SUPA_URL + "/rest/v1/" + t + "?id=eq." + id, { method: "PATCH", headers: { ...supa.h(tk), Prefer: "return=representation" }, body: JSON.stringify(d) }); return r.json(); },
  async del(t, id, tk) { await fetch(SUPA_URL + "/rest/v1/" + t + "?id=eq." + id, { method: "DELETE", headers: supa.h(tk) }); },
};

/* ══ HELPERS ══ */
const F = {
  cur: (v) => { if (!v) return ""; return (parseFloat(String(v).replace(/[^\d]/g, "")) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); },
  raw: (v) => String(v).replace(/[^\d]/g, ""),
  cpf: (v) => { const d = String(v || "").replace(/\D/g, ""); if (!d) return ""; return d.length <= 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5"); },
  cnpj: (v) => { const d = String(v || "").replace(/\D/g, ""); return d ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5") : ""; },
  ph: (v) => { const d = String(v || "").replace(/\D/g, ""); if (!d) return ""; return d.length <= 10 ? d.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3") : d.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3"); },
  cep: (v) => String(v || "").replace(/\D/g, "").replace(/(\d{5})(\d{3})/, "$1-$2"),
  today: () => { const d = new Date(); return d.getDate().toString().padStart(2, "0") + "/" + (d.getMonth() + 1).toString().padStart(2, "0") + "/" + d.getFullYear(); },
  code: () => "CL-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
  uid: () => crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
};
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const I = {
  sun: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>,
  tool: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
  clip: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>,
  users: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  bank: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>,
  bld: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H3m18 0h-2M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5"/></svg>,
  usr: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  out: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  menu: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>,
  chk: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>,
  pdf: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>,
  prt: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z"/></svg>,
  pen: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z"/></svg>,
  del: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>,
  plus: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>,
  srch: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>,
};
const DOCS = [
  { id: "compra", title: "Contrato Solar", icon: I.sun },
  { id: "servico", title: "Prestação de Serviço", icon: I.tool },
  { id: "procuracao", title: "Procuração", icon: I.clip },
  { id: "pj", title: "Contrato PJ", icon: I.users },
  { id: "banco", title: "Proposta Bancária", icon: I.bank },
];
const FIELDS = {
  compra: [{k:"potencia",l:"Potência (kWp)"},{k:"qtd_modulos",l:"Qtd. módulos"},{k:"potencia_modulo",l:"Potência módulo (W)"},{k:"marca_modulo",l:"Marca/modelo módulo"},{k:"qtd_inversores",l:"Qtd. inversores"},{k:"potencia_inversor",l:"Potência inversor (kW)"},{k:"marca_inversor",l:"Marca/modelo inversor"},{k:"tipo_estrutura",l:"Tipo estrutura"},{k:"valor",l:"Valor total",t:"cur"},{k:"entrada",l:"Valor entrada",t:"cur"},{k:"qtd_parcelas",l:"Nº parcelas"},{k:"valor_parcela",l:"Valor parcela",t:"cur"},{k:"forma_entrada",l:"Forma entrada"},{k:"forma_parcela",l:"Forma parcelas"},{k:"gar_modulos",l:"Garantia módulos (anos)"},{k:"gar_inversor",l:"Garantia inversor (anos)"},{k:"gar_instalacao",l:"Garantia instalação (anos)"}],
  servico: [{k:"prestador",l:"Nome prestador"},{k:"cpf_prestador",l:"CPF prestador"},{k:"rg_prestador",l:"RG prestador"},{k:"endereco_inst",l:"Endereço instalação"},{k:"valor_servico",l:"Valor serviço",t:"cur"},{k:"prazo_dias",l:"Prazo (dias úteis)"}],
  procuracao: [{k:"uc",l:"Unidade Consumidora (UC)"},{k:"concessionaria",l:"Concessionária"},{k:"proc1_nome",l:"Procurador 1 - Nome completo"},{k:"proc1_nacionalidade",l:"Procurador 1 - Nacionalidade"},{k:"proc1_estado_civil",l:"Procurador 1 - Estado civil"},{k:"proc1_profissao",l:"Procurador 1 - Profissão"},{k:"proc1_crea",l:"Procurador 1 - CREA"},{k:"proc1_cpf",l:"Procurador 1 - CPF"},{k:"proc1_rg",l:"Procurador 1 - RG"},{k:"proc1_endereco",l:"Procurador 1 - Endereço completo"},{k:"proc2_nome",l:"Procurador 2 - Nome (opcional)"},{k:"proc2_nacionalidade",l:"Procurador 2 - Nacionalidade"},{k:"proc2_estado_civil",l:"Procurador 2 - Estado civil"},{k:"proc2_cpf",l:"Procurador 2 - CPF"},{k:"proc2_endereco",l:"Procurador 2 - Endereço completo"}],
  pj: [{k:"vendedor_nome",l:"Nome/Razão Social"},{k:"vendedor_cnpj",l:"CNPJ vendedor"},{k:"comissao_pct",l:"Comissão (%)"},{k:"salario_base",l:"Salário base garantido",t:"cur"},{k:"prazo_pgto",l:"Prazo pgto (dias)"},{k:"vigencia",l:"Vigência (meses)"}],
  banco: [{k:"banco_nome",l:"Banco"},{k:"agencia",l:"Agência"},{k:"conta",l:"Conta corrente"},{k:"potencia_sistema",l:"Potência (kWp)"},{k:"qtd_modulos",l:"Qtd. módulos"},{k:"potencia_modulo",l:"Potência módulo (W)"},{k:"marca_modulo",l:"Marca/modelo módulo"},{k:"marca_inversor",l:"Marca/modelo inversor"},{k:"potencia_inversor",l:"Potência inversor (W)"},{k:"valor_total",l:"Valor total",t:"cur"},{k:"validade",l:"Validade (dias)"}],
};

async function buscaCep(cep, setter) { const c = cep.replace(/\D/g, ""); if (c.length !== 8) return; try { const r = await fetch("https://viacep.com.br/ws/" + c + "/json/"); const d = await r.json(); if (!d.erro) setter((p) => ({ ...p, endereco: d.logradouro || p.endereco, bairro: d.bairro || "", cidade: d.localidade || p.cidade, estado: d.uf || p.estado })); } catch (e) {} }

function Inp({ label, value, onChange, placeholder, type, full, onBlur }) {
  const cls = "w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-[13px] text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition";
  return (<div className={full ? "sm:col-span-2" : ""}><label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wide mb-1.5">{label}</label>
    {type === "ta" ? <textarea value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className={cls + " resize-y"} />
    : type === "select" ? <select value={value || ""} onChange={(e) => onChange(e.target.value)} className={cls}><option value="">Selecione</option>{placeholder?.map((o) => <option key={o} value={o}>{o}</option>)}</select>
    : <input value={value || ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} placeholder={placeholder} type={type || "text"} className={cls} />}
  </div>);
}
function Modal({ title, onClose, children }) { return (<div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}><div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div className="flex items-center justify-between px-6 py-4 border-b border-slate-100"><h3 className="text-[15px] font-semibold text-slate-800">{title}</h3><button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100">&#10005;</button></div><div className="p-6">{children}</div></div></div>); }

function ClientForm({ initial, onSave, onCancel }) {
  const [c, sc] = useState(initial || { codigo:F.code(),nome:"",cpf_cnpj:"",rg:"",endereco:"",bairro:"",cep:"",cidade:"",estado:"",email:"",telefone:"",concessionaria:"",titular_homologacao_nome:"",titular_homologacao_cpf:"" });
  const u = (k, v) => sc((p) => ({ ...p, [k]: v }));
  const hCep = (v) => { const r = v.replace(/\D/g,"").slice(0,8); u("cep",r); if(r.length===8) buscaCep(r,sc); };
  return (<div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <Inp label="Código" value={c.codigo} onChange={(v)=>u("codigo",v)} placeholder="CL-XXXX"/>
    <Inp label="Nome completo" value={c.nome} onChange={(v)=>u("nome",v)} placeholder="Nome"/>
    <Inp label="CPF/CNPJ" value={F.cpf(c.cpf_cnpj)} onChange={(v)=>u("cpf_cnpj",v.replace(/\D/g,"").slice(0,14))} placeholder="000.000.000-00"/>
    <Inp label="RG" value={c.rg} onChange={(v)=>u("rg",v)} placeholder="MG-00.000.000"/>
    <Inp label="Telefone" value={F.ph(c.telefone)} onChange={(v)=>u("telefone",v.replace(/\D/g,"").slice(0,11))} placeholder="(00) 00000-0000"/>
    <Inp label="E-mail" value={c.email} onChange={(v)=>u("email",v)} placeholder="email@ex.com"/>
    <Inp label="CEP" value={F.cep(c.cep)} onChange={hCep} placeholder="00000-000"/>
    <Inp label="Endereço" value={c.endereco} onChange={(v)=>u("endereco",v)} placeholder="Rua, nº"/>
    <Inp label="Bairro" value={c.bairro} onChange={(v)=>u("bairro",v)} placeholder="Bairro"/>
    <Inp label="Cidade" value={c.cidade} onChange={(v)=>u("cidade",v)} placeholder="Uberlândia"/>
    <Inp label="Estado" value={c.estado} onChange={(v)=>u("estado",v)} type="select" placeholder={UFS}/>
    <Inp label="Concessionária" value={c.concessionaria} onChange={(v)=>u("concessionaria",v)} placeholder="CEMIG"/>
  </div>
  <div className="mt-5 pt-4 border-t border-slate-100">
    <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-3">Titular da Homologação (opcional)</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Inp label="Nome (titular)" value={c.titular_homologacao_nome} onChange={(v)=>u("titular_homologacao_nome",v)} placeholder="Se diferente do cliente"/>
      <Inp label="CPF (titular)" value={F.cpf(c.titular_homologacao_cpf)} onChange={(v)=>u("titular_homologacao_cpf",v.replace(/\D/g,"").slice(0,11))} placeholder="Se diferente"/>
    </div>
  </div>
  <div className="flex justify-end gap-3 mt-5">
    <button onClick={onCancel} className="px-4 py-2 text-[13px] rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">Cancelar</button>
    <button onClick={()=>onSave(c)} disabled={!c.nome} className="px-5 py-2 text-[13px] rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-40">Salvar</button>
  </div></div>);
}

function ClientList({ clients, selectable, selected, onSelect, onEdit, onDelete }) {
  const [q, sq] = useState("");
  const fl = clients.filter((c) => c.nome?.toLowerCase().includes(q.toLowerCase())||(c.cpf_cnpj||"").includes(q)||(c.codigo||"").toLowerCase().includes(q.toLowerCase()));
  return (<div>
    {clients.length > 0 && <div className="relative mb-3"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{I.srch}</span><input value={q} onChange={(e)=>sq(e.target.value)} placeholder="Buscar nome, CPF ou código..." className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-[13px] outline-none focus:border-blue-500"/></div>}
    <div className="max-h-52 overflow-y-auto space-y-1.5">
      {fl.length===0?<div className="text-center py-8 text-slate-400 text-[13px]">{clients.length===0?"Nenhum cliente":"Sem resultados"}</div>:
      fl.map((c)=>(<div key={c.id} onClick={selectable?()=>onSelect(c):undefined} className={"flex items-center justify-between px-3.5 py-3 rounded-lg cursor-pointer border transition "+(selectable&&selected?.id===c.id?"border-blue-500 bg-blue-50/70":"border-slate-100 bg-white hover:border-slate-300")}>
        <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{c.codigo}</span><span className="font-medium text-[13px] text-slate-800 truncate">{c.nome}</span></div><div className="text-[11px] text-slate-400 truncate mt-0.5">{F.cpf(c.cpf_cnpj)}</div></div>
        <div className="flex gap-1 ml-2 shrink-0">{onEdit&&<button onClick={(e)=>{e.stopPropagation();onEdit(c);}} className="p-1.5 rounded text-slate-400 hover:text-blue-600">{I.pen}</button>}{onDelete&&<button onClick={(e)=>{e.stopPropagation();onDelete(c.id);}} className="p-1.5 rounded text-slate-400 hover:text-red-500">{I.del}</button>}</div>
      </div>))}
    </div>
  </div>);
}

function Preview({type,co,cl,fields,bc}){
  const v=(k)=>fields[k]||"________";const cv=(k)=>fields[k]?F.cur(fields[k]):"________";
  const T=({children})=><p className="text-[10px] font-semibold uppercase tracking-widest text-blue-700 mt-5 mb-1.5">{children}</p>;
  const P=({children,b})=><p className={"text-[12.5px] leading-[1.9] text-slate-700 mb-1.5 "+(b?"font-semibold":"")}>{children}</p>;
  const H=({children})=><h2 className="text-center text-[13px] font-bold uppercase tracking-[0.15em] text-slate-800 mb-5 pb-3 border-b-2 border-slate-200">{children}</h2>;
  const emp=co.nome_empresa||"________";const cnj=F.cnpj(co.cnpj)||"________";const cid=co.cidade||"________";const est=co.estado||"__";
  const cli=cl?.nome||"________";const cpfc=F.cpf(cl?.cpf_cnpj)||"________";
  const endc=cl?.endereco?(cl.endereco+(cl.bairro?", "+cl.bairro:"")+", "+cl.cidade+" - "+cl.estado):"________";
  const titN=cl?.titular_homologacao_nome||cli;const titC=cl?.titular_homologacao_cpf?F.cpf(cl.titular_homologacao_cpf):cpfc;

  const wrap="bg-white border border-slate-200 rounded-xl p-7 leading-relaxed max-h-[65vh] overflow-y-auto shadow-sm";
  if(type==="compra") return <div className={wrap}><H>Contrato de Instalação de Usina Fotovoltaica</H><P>Entre: <strong>{emp}</strong>, CNPJ {cnj}, {cid}-{est} (CONTRATADA), e <strong>{cli}</strong>, CPF/CNPJ {cpfc}, {endc} (CLIENTE).</P><T>1. Objeto</T><P>Usina de <strong>{v("potencia")} kWp</strong>, com {v("qtd_modulos")} módulos de {v("potencia_modulo")}W {v("marca_modulo")}, {v("qtd_inversores")} inversor(es) {v("marca_inversor")} de {v("potencia_inversor")}kW, estrutura {v("tipo_estrutura")}, cabos e conectores. Especificações conforme ANEEL.</P><T>2. Prazos</T><P>Projeto: 10 dias. Aprovação: até 45 dias. Instalação: 30 dias úteis.</P><T>3. Valor</T><P b>{cv("valor")}</P><P>Entrada: {cv("entrada")} via {v("forma_entrada")}. Parcelas: {v("qtd_parcelas")}x {cv("valor_parcela")} via {v("forma_parcela")}.</P><T>4. Garantias</T><P>Módulos: {v("gar_modulos")} anos. Inversor: {v("gar_inversor")} anos. Instalação: {v("gar_instalacao")} anos.</P><T>5. Obrigações do Cliente</T><P>Documentação, acesso ao local, manutenção da área.</P><T>6. Rescisão</T><P>Aviso 30 dias. Multa 10%.</P><T>7. Desempenho</T><P>Geração pode variar até 10%. Sem responsabilidade por fatores externos.</P><T>8. Foro</T><P>Comarca de {cid}-{est}.</P><P b>{cid}, {F.today()}</P></div>;
  if(type==="servico") return <div className={wrap}><H>Contrato de Prestação de Serviços</H><P>CONTRATANTE: <strong>{emp}</strong>, CNPJ {cnj}.</P><P>CONTRATADO: <strong>{v("prestador")}</strong>, CPF {v("cpf_prestador")}, RG {v("rg_prestador")}.</P><T>Objeto</T><P>Instalação em: {v("endereco_inst")}.</P><T>Valor</T><P b>{cv("valor_servico")}</P><T>Prazo</T><P>{v("prazo_dias")} dias úteis.</P><T>Obrigações</T><P>Montagem mecânica; elétrica CC/CA; inversores; comissionamento; estanqueidade; NR-35/NR-10/NR-06; relatório fotográfico; EPIs.</P><T>Foro</T><P>{cid}-{est}. {F.today()}</P></div>;
  if(type==="procuracao") return <div className={wrap}><H>Procuração</H><P>Pelo presente instrumento de procuração,</P><P><strong>Nome:</strong> {titN}</P><P><strong>CPF:</strong> {titC}</P><P><strong>Endereço:</strong> {endc}</P><P><strong>CEP:</strong> {F.cep(cl?.cep)||"________"}</P><P><strong>UC:</strong> {v("uc")}</P><P><strong>Concessionária:</strong> {v("concessionaria")}</P>{cl?.titular_homologacao_nome&&<P><em>(Titular da homologação — contratante: {cli}, CPF {cpfc})</em></P>}<P className="mt-4">nomeia e constitui como bastante procuradores:</P><P><strong>{v("proc1_nome")}</strong>, {v("proc1_nacionalidade")}, {v("proc1_estado_civil")}, {v("proc1_profissao")}, inscrito no CREA sob o n.o {v("proc1_crea")} e CPF sob o n.o {v("proc1_cpf")}, RG n.o {v("proc1_rg")}, residente e domiciliado em {v("proc1_endereco")};</P>{v("proc2_nome")!=="________"&&<P><strong>{v("proc2_nome")}</strong>, {v("proc2_nacionalidade")}, {v("proc2_estado_civil")}, CPF {v("proc2_cpf")}, residente em {v("proc2_endereco")};</P>}<P className="mt-4">a fim de conferir amplos, gerais e ilimitados poderes para que os outorgados os represente, especialmente à distribuidora mencionada acima a fim de representá-lo em todos os assuntos com a Concessionária, como: apresentação de projetos, análise de carga, troca de titularidade, atualização cadastral, assinatura de contratos e relacionamentos operacionais.</P><P b className="text-right mt-8">{cid}, {F.today()}</P><div className="mt-12 text-center"><div className="border-b border-slate-400 w-64 mx-auto mb-1 h-8"/><P>ASSINATURA</P></div></div>;
  if(type==="pj") return <div className={wrap}><H>Contrato Comercial PJ</H><P>CONTRATANTE: <strong>{emp}</strong>.</P><P>CONTRATADO: <strong>{v("vendedor_nome")}</strong>, CNPJ {v("vendedor_cnpj")}.</P><T>Comissão</T><P>{v("comissao_pct")}% sobre valor líquido.</P><P><strong>Base garantido:</strong> {cv("salario_base")}. Comissões inferiores = recebe o base. Superiores = recebe só comissões.</P><T>Pagamento</T><P>Até {v("prazo_pgto")} dias. Vigência: {v("vigencia")} meses.</P><P b>SEM VÍNCULO EMPREGATÍCIO.</P><T>Foro</T><P>{cid}-{est}. {F.today()}</P></div>;
  return <div className={wrap}><H>Proposta de Banco</H><P><strong>CLIENTE:</strong> {cli}</P><P><strong>BANCO:</strong> {v("banco_nome")}</P><P><strong>AGÊNCIA:</strong> {v("agencia")}</P><P><strong>CONTA CORRENTE:</strong> {v("conta")}</P><P className="mt-3">Conforme normativas, anexamos os seguintes documentos para formalização da operação de crédito. Autorizamos o acesso aos registros contábeis, assinada abaixo pelo representante legal.</P><div className="mt-4 border-t border-slate-200 pt-4 flex justify-around text-center"><div><div className="border-b border-slate-400 w-48 mb-1 h-8"/><P b>{cli}</P><P>{cpfc}</P></div><div><div className="border-b border-slate-400 w-48 mb-1 h-8"/><P b>{emp}</P><P>{cnj}</P></div></div><div className="mt-6 border-t border-slate-200 pt-4"><P><strong>NOME:</strong> {cli}</P><P><strong>CPF/CNPJ:</strong> {cpfc}</P><P><strong>END.:</strong> {cl?.endereco||"________"} <strong>CEP:</strong> {F.cep(cl?.cep)||"________"}</P><P><strong>BAIRRO:</strong> {cl?.bairro||"________"} <strong>CIDADE:</strong> {cl?.cidade||"________"} <strong>UF:</strong> {cl?.estado||"__"}</P></div><P className="mt-4">Prezado(s) Senhor(s), fornecemos características e preço público à vista do produto abaixo.</P><P b>{v("potencia_sistema")} kWp SISTEMA GERADOR DE ENERGIA SOLAR FOTOVOLTAICA</P><T>Equipamentos</T><P>{v("qtd_modulos")} MÓDULOS {v("potencia_modulo")}W {v("marca_modulo")}</P><P>1 INVERSOR {v("marca_inversor")} {v("potencia_inversor")}W</P><P>1 MONITORAMENTO WI-FI</P><P>1 KIT CABO SOLAR 6MM E CONECTORES MC4</P><P>1 KIT ESTRUTURA SOLAR PARA FIXAÇÃO</P><P>1 LOGÍSTICA E TRANSPORTE</P><P>1 PROJETO ELÉTRICO E HOMOLOGAÇÃO</P><P>1 ASSISTÊNCIA TÉCNICA E GARANTIA 1 ANO</P><div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-4"><P b>VALOR TOTAL: {cv("valor_total")}</P>{bc&&bc.total>0&&<div><P b>VALOR EQUIPAMENTO: {bc.equip.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</P><P b>VALOR MÃO DE OBRA: {bc.mao.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</P></div>}</div><P><strong>DATA DE EMISSÃO:</strong> {F.today()}</P><P><strong>VALIDADE:</strong> {v("validade")} dias</P><div className="mt-4 border-t border-slate-200 pt-4 flex justify-around text-center"><div><div className="border-b border-slate-400 w-48 mb-1 h-8"/><P b>{cli}</P><P>{cpfc}</P></div><div><div className="border-b border-slate-400 w-48 mb-1 h-8"/><P b>{emp}</P><P>{cnj}</P></div></div></div>;
}


/* ════ APP ════ */
export default function App() {
  const [session, setSess] = useState(null);
  const [page, sp] = useState("home");
  const [toast, stt] = useState(null);
  const [co, sco] = useState({nome_empresa:"",cnpj:"",endereco:"",bairro:"",cidade:"",estado:"",cep:"",email:"",telefone:"",responsavel:""});
  const [coId, scoId] = useState(null);
  const [clients, scl] = useState([]);
  const [dType, sdt] = useState(null);
  const [selCl, ssl] = useState(null);
  const [dF, sdf] = useState({});
  const [clM, scm] = useState(false);
  const [eCl, sec] = useState(null);
  const [mob, smb] = useState(false);
  const [prev, sprv] = useState(false);

  const flash = useCallback((m) => { stt(m); setTimeout(() => stt(null), 2500); }, []);
  const token = session?.access_token;
  const uid = session?.user?.id;

  useEffect(() => {
    if (!session || DEMO) return;
    (async () => {
      try {
        const [comp, cls] = await Promise.all([supa.sel("companies", token, "user_id=eq." + uid), supa.sel("clients", token, "user_id=eq." + uid + "&order=created_at.desc")]);
        if (comp?.[0]) { scoId(comp[0].id); const c = comp[0]; sco({nome_empresa:c.nome_empresa||"",cnpj:c.cnpj||"",endereco:c.endereco||"",bairro:c.bairro||"",cidade:c.cidade||"",estado:c.estado||"",cep:c.cep||"",email:c.email||"",telefone:c.telefone||"",responsavel:c.responsavel||""}); }
        if (Array.isArray(cls)) scl(cls);
      } catch (e) {}
    })();
  }, [session]);

  const startDoc = (t) => { sdt(t); ssl(null); sdf({}); sp("doc"); smb(false); sprv(false); };
  const goHome = () => { sp("home"); sdt(null); sprv(false); smb(false); };

  const saveCl = async (c) => {
    if (DEMO) {
      if (eCl) scl((p) => p.map((x) => x.id === eCl.id ? {...x,...c} : x));
      else scl((p) => [{...c, id: F.uid()}, ...p]);
    } else {
      try {
        if (eCl) { await supa.upd("clients", eCl.id, c, token); scl((p) => p.map((x) => x.id === eCl.id ? {...x,...c} : x)); }
        else { const r = await supa.ins("clients", {...c, user_id: uid}, token); if (r?.[0]) scl((p) => [r[0], ...p]); }
      } catch (e) {}
    }
    sec(null); scm(false); flash("Cliente salvo");
  };
  const delCl = async (id) => { if (!DEMO) await supa.del("clients", id, token); scl((p) => p.filter((x) => x.id !== id)); if (selCl?.id === id) ssl(null); };
  const saveCo = async () => { if (!DEMO && coId) await supa.upd("companies", coId, co, token); flash("Dados salvos"); };
  const saveDoc = async () => { if (!DEMO) await supa.ins("documents", { user_id: uid, tipo: dType, cliente_id: selCl?.id, cliente_nome: selCl?.nome || "", dados_json: dF, status: "gerado" }, token); flash("Documento gerado"); };

  const bc = useMemo(() => { if (dType !== "banco" || !dF.valor_total) return null; const r = parseFloat(F.raw(dF.valor_total)) / 100; return { equip: Math.round(r*0.82*100)/100, mao: Math.round(r*0.18*100)/100, total: r }; }, [dType, dF.valor_total]);
  const hCoCep = (v) => { const r = v.replace(/\D/g,"").slice(0,8); sco((p)=>({...p,cep:r})); if(r.length===8) buscaCep(r,sco); };

  if (!session) return <Login onLogin={(s) => { setSess(s); flash("Bem-vindo ao SolarDoc Pro"); }} />;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {mob && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => smb(false)} />}
      <aside className={"fixed inset-y-0 left-0 z-40 w-56 flex flex-col shrink-0 lg:static lg:translate-x-0 transition-transform duration-200 " + (mob ? "translate-x-0" : "-translate-x-full lg:translate-x-0")} style={{background:"linear-gradient(180deg, #0f172a 0%, #1e293b 100%)"}}>
        <div className="px-5 py-5 cursor-pointer" onClick={goHome}>
          <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">{I.sun}</div><div><div className="text-white text-[15px] font-bold tracking-tight leading-none">SolarDoc</div><div className="text-slate-400 text-[10px] font-semibold tracking-[0.2em] uppercase mt-0.5">Pro</div></div></div>
          <p className="text-slate-500 text-[10px] mt-3 leading-tight">Documentos descomplicados<br/>em menos de 1 minuto</p>
          {DEMO && <span className="inline-block mt-2 text-[9px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-semibold">MODO DEMO</span>}
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          <p className="px-3 pt-3 pb-1 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Geral</p>
          {[{id:"company",l:"Dados da Empresa",i:I.bld},{id:"clients",l:"Clientes",i:I.usr}].map((n)=>(<button key={n.id} onClick={()=>{sp(n.id);sdt(null);smb(false);sprv(false);}} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition "+(page===n.id&&!dType?"bg-white/10 text-white font-medium":"text-slate-400 hover:bg-white/5 hover:text-slate-200")}><span className="opacity-70">{n.i}</span>{n.l}</button>))}
          <p className="px-3 pt-4 pb-1 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Documentos</p>
          {DOCS.map((d)=>(<button key={d.id} onClick={()=>startDoc(d.id)} className={"w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition "+(dType===d.id?"bg-blue-600 text-white font-medium shadow-lg shadow-blue-600/30":"text-slate-400 hover:bg-white/5 hover:text-slate-200")}><span className={dType===d.id?"":"opacity-70"}>{d.icon}</span><span className="truncate">{d.title}</span></button>))}
        </nav>
        <div className="px-3 py-4 border-t border-white/5"><button onClick={()=>{setSess(null);goHome();DEMO=false;}} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-slate-500 hover:bg-white/5 hover:text-slate-300">{I.out}<span>Sair</span></button></div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="sticky top-0 z-20 bg-white border-b border-slate-100 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3"><button onClick={()=>smb(true)} className="lg:hidden w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">{I.menu}</button><h1 className="text-[15px] font-semibold text-slate-800">{page==="home"&&!dType?"Bem-vindo":""}{page==="company"?"Dados da Empresa":""}{page==="clients"?"Clientes":""}{dType?DOCS.find((d)=>d.id===dType)?.title:""}</h1></div>
          <div className="text-[11px] text-slate-400">{session?.user?.email || "demo@solardoc.pro"}</div>
        </div>

        <div className="p-5 sm:p-6 max-w-5xl">
          {page==="home"&&!dType&&<div><p className="text-slate-500 text-[13px] mb-5">Selecione um documento no menu para gerar.</p><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{DOCS.map((d)=>(<div key={d.id} onClick={()=>startDoc(d.id)} className="flex items-center gap-4 p-5 rounded-xl bg-white border border-slate-100 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all group"><div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">{d.icon}</div><span className="text-[14px] font-medium text-slate-700">{d.title}</span></div>))}</div></div>}

          {page==="company"&&<div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm"><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Inp label="Razão Social" value={co.nome_empresa} onChange={(v)=>sco((p)=>({...p,nome_empresa:v}))} placeholder="Aioros Group"/>
            <Inp label="CNPJ" value={F.cnpj(co.cnpj)} onChange={(v)=>sco((p)=>({...p,cnpj:v.replace(/\D/g,"").slice(0,14)}))} placeholder="00.000.000/0000-00"/>
            <Inp label="Responsável" value={co.responsavel} onChange={(v)=>sco((p)=>({...p,responsavel:v}))} placeholder="Nome"/>
            <Inp label="E-mail" value={co.email} onChange={(v)=>sco((p)=>({...p,email:v}))} placeholder="contato@empresa.com"/>
            <Inp label="Telefone" value={F.ph(co.telefone)} onChange={(v)=>sco((p)=>({...p,telefone:v.replace(/\D/g,"").slice(0,11)}))} placeholder="(00) 00000-0000"/>
            <Inp label="CEP" value={F.cep(co.cep)} onChange={hCoCep} placeholder="00000-000"/>
            <Inp label="Endereço" value={co.endereco} onChange={(v)=>sco((p)=>({...p,endereco:v}))} placeholder="Rua, nº"/>
            <Inp label="Bairro" value={co.bairro} onChange={(v)=>sco((p)=>({...p,bairro:v}))} placeholder="Bairro"/>
            <Inp label="Cidade" value={co.cidade} onChange={(v)=>sco((p)=>({...p,cidade:v}))} placeholder="Uberlândia"/>
            <Inp label="Estado" value={co.estado} onChange={(v)=>sco((p)=>({...p,estado:v}))} type="select" placeholder={UFS}/>
          </div><div className="flex justify-end mt-5"><button onClick={saveCo} className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700">Salvar</button></div></div>}

          {page==="clients"&&<div><div className="flex justify-end mb-4"><button onClick={()=>{sec(null);scm(true);}} className="flex items-center gap-2 px-4 py-2.5 text-[13px] rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">{I.plus} Novo cliente</button></div><div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm"><ClientList clients={clients} onEdit={(c)=>{sec(c);scm(true);}} onDelete={delCl}/></div></div>}

          {page==="doc"&&dType&&!prev&&<div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4"><h3 className="text-[14px] font-semibold text-slate-700">Cliente</h3><button onClick={()=>{sec(null);scm(true);}} className="flex items-center gap-1.5 text-[12px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600">{I.plus} Novo</button></div>
              <ClientList clients={clients} selectable selected={selCl} onSelect={(c)=>ssl(c)} onEdit={(c)=>{sec(c);scm(true);}} onDelete={delCl}/>
              {selCl&&<div className="mt-3 flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-[12px] text-blue-700 font-medium">{I.chk} {selCl.nome} ({selCl.codigo})</div>}
            </div>
            <div className="lg:col-span-3 bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
              <h3 className="text-[14px] font-semibold text-slate-700 mb-4">{DOCS.find((d)=>d.id===dType)?.title}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{FIELDS[dType].map((f)=>(<Inp key={f.k} label={f.l} value={f.t==="cur"?F.cur(dF[f.k]||""):(dF[f.k]||"")} onChange={(v)=>{const v2=f.t==="cur"?F.raw(v):v;sdf((p)=>({...p,[f.k]:v2}));}} type={f.t==="cur"?"text":f.t}/>))}</div>
              {dType==="banco"&&bc&&bc.total>0&&<div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-lg text-[13px]">Equip: <strong>{bc.equip.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong> — M.O: <strong>{bc.mao.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong></div>}
              <div className="flex justify-end mt-5"><button disabled={!selCl} onClick={()=>sprv(true)} className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 disabled:opacity-40">Visualizar</button></div>
            </div>
          </div>}

          {page==="doc"&&dType&&prev&&<div>
            <Preview type={dType} co={co} cl={selCl} fields={dF} bc={bc}/>
            <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-slate-200">
              <button onClick={()=>sprv(false)} className="flex items-center gap-2 px-4 py-2.5 text-[13px] rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">{I.back} Editar</button>
              <button onClick={saveDoc} className="flex items-center gap-2 px-4 py-2.5 text-[13px] rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">{I.pdf} Gerar e Salvar</button>
              <button onClick={()=>window.print()} className="flex items-center gap-2 px-4 py-2.5 text-[13px] rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">{I.prt} Imprimir</button>
            </div>
          </div>}
        </div>
      </main>

      {clM&&<Modal title={eCl?"Editar cliente":"Novo cliente"} onClose={()=>{scm(false);sec(null);}}><ClientForm initial={eCl} onSave={saveCl} onCancel={()=>{scm(false);sec(null);}}/></Modal>}
      {toast&&<div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-5 py-3 rounded-xl text-[13px] font-medium shadow-2xl z-50 flex items-center gap-2">{I.chk} {toast}</div>}
    </div>
  );
}

/* ════ LOGIN ════ */
function Login({ onLogin }) {
  const [tab, stab] = useState("login");
  const [f, sf] = useState({cnpj:"",email:"",senha:"",nome:"",nome_empresa:"",confirmar_senha:""});
  const [err, serr] = useState("");
  const [ld, sld] = useState(false);
  const u = (k, v) => sf((p) => ({...p, [k]: v}));

  const doLogin = async () => {
    if (!f.email || !f.senha) { serr("Preencha todos os campos"); return; }
    sld(true); serr("");
    try {
      const r = await supa.auth("token?grant_type=password", { email: f.email, password: f.senha });
      sld(false);
      if (r.error) { serr(r.error.message || "Erro ao entrar"); return; }
      DEMO = false;
      onLogin(r);
    } catch (e) {
      sld(false); serr("Erro de conexão. Use o modo demo.");
    }
  };

  const doReg = async () => {
    if (!f.nome||!f.nome_empresa||!f.cnpj||!f.email||!f.senha) { serr("Preencha todos os campos"); return; }
    if (f.senha !== f.confirmar_senha) { serr("Senhas não conferem"); return; }
    if (f.senha.length < 6) { serr("Senha: mínimo 6 caracteres"); return; }
    sld(true); serr("");
    try {
      const r = await supa.auth("signup", { email: f.email, password: f.senha, data: { nome: f.nome, nome_empresa: f.nome_empresa, cnpj: f.cnpj } });
      sld(false);
      if (r.error) { serr(r.error.message); return; }
      if (r.access_token) { DEMO = false; onLogin(r); return; }
      serr("Verifique seu e-mail para confirmar o cadastro.");
    } catch (e) { sld(false); serr("Erro de conexão."); }
  };

  const doDemo = () => {
    DEMO = true;
    onLogin({ access_token: "demo", user: { id: "demo", email: "demo@solardoc.pro" } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-slate-900">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8"><div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">{I.sun}</div><div><div className="text-white text-xl font-bold tracking-tight">SolarDoc</div><div className="text-slate-400 text-[10px] font-semibold tracking-[0.25em] uppercase">Pro</div></div></div>
        <div className="bg-white rounded-2xl shadow-2xl p-7">
          <div className="flex border-b border-slate-200 mb-6">
            <button onClick={()=>{stab("login");serr("");}} className={"flex-1 pb-3 text-[14px] font-medium border-b-2 transition "+(tab==="login"?"border-blue-600 text-blue-600":"border-transparent text-slate-400")}>Entrar</button>
            <button onClick={()=>{stab("register");serr("");}} className={"flex-1 pb-3 text-[14px] font-medium border-b-2 transition "+(tab==="register"?"border-blue-600 text-blue-600":"border-transparent text-slate-400")}>Cadastrar</button>
          </div>
          <div className="space-y-4">
            {tab==="login"?<div className="space-y-4">
              <Inp label="E-mail" value={f.email} onChange={(v)=>u("email",v)} placeholder="email@empresa.com" type="email"/>
              <Inp label="Senha" value={f.senha} onChange={(v)=>u("senha",v)} placeholder="Sua senha" type="password"/>
            </div>:<div className="space-y-4">
              <Inp label="Responsável" value={f.nome} onChange={(v)=>u("nome",v)} placeholder="Nome completo"/>
              <Inp label="Razão social" value={f.nome_empresa} onChange={(v)=>u("nome_empresa",v)} placeholder="Solar Energy Ltda"/>
              <Inp label="CNPJ" value={F.cnpj(f.cnpj)} onChange={(v)=>u("cnpj",v.replace(/\D/g,"").slice(0,14))} placeholder="00.000.000/0000-00"/>
              <Inp label="E-mail" value={f.email} onChange={(v)=>u("email",v)} placeholder="email@empresa.com" type="email"/>
              <Inp label="Senha" value={f.senha} onChange={(v)=>u("senha",v)} placeholder="Mínimo 6 caracteres" type="password"/>
              <Inp label="Confirmar" value={f.confirmar_senha} onChange={(v)=>u("confirmar_senha",v)} placeholder="Repita a senha" type="password"/>
            </div>}
            {err&&<p className="text-red-500 text-[12px] font-medium">{err}</p>}
            <button onClick={tab==="login"?doLogin:doReg} disabled={ld} className="w-full py-3 rounded-xl bg-blue-600 text-white text-[14px] font-semibold hover:bg-blue-700 disabled:opacity-50">
              {ld?"Aguarde...":tab==="login"?"Entrar":"Criar conta"}
            </button>
            <div className="text-center pt-2 border-t border-slate-100 mt-4">
              <button onClick={doDemo} className="text-[13px] text-slate-500 hover:text-blue-600 transition font-medium">
                Entrar em modo demonstração
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
