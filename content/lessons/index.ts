import type { LessonId } from "../outline";
import type { LessonSource } from "../source";
import { agile } from "./agile";
import { aiatk } from "./aiatk";
import { api } from "./api";
import { audit } from "./audit";
import { auth } from "./auth";
import { avail } from "./avail";
import { bep } from "./bep";
import { bigo } from "./bigo";
import { bit } from "./bit";
import { biz } from "./biz";
import { bof } from "./bof";
import { books } from "./books";
import { bpr } from "./bpr";
import { cert } from "./cert";
import { cia } from "./cia";
import { cloud } from "./cloud";
import { compile } from "./compile";
import { cp } from "./cp";
import { cpu } from "./cpu";
import { crime } from "./crime";
import { csrf } from "./csrf";
import { ddos } from "./ddos";
import { dev } from "./dev";
import { dnsp } from "./dnsp";
import { draw } from "./draw";
import { dwh } from "./dwh";
import { er } from "./er";
import { ethics } from "./ethics";
import { evm } from "./evm";
import { file } from "./file";
import { float } from "./float";
import { fw } from "./fw";
import { gate } from "./gate";
import { graph } from "./graph";
import { hash } from "./hash";
import { hex } from "./hex";
import { http } from "./http";
import { inc } from "./inc";
import { insider } from "./insider";
import { io } from "./io";
import { ip } from "./ip";
import { itil } from "./itil";
import { key } from "./key";
import { law } from "./law";
import { layer } from "./layer";
import { list } from "./list";
import { llm } from "./llm";
import { logic } from "./logic";
import { loop } from "./loop";
import { mac } from "./mac";
import { mail } from "./mail";
import { mal } from "./mal";
import { market } from "./market";
import { media } from "./media";
import { mem } from "./mem";
import { ml } from "./ml";
import { mod } from "./mod";
import { mode } from "./mode";
import { move } from "./move";
import { neg } from "./neg";
import { norm } from "./norm";
import { oauth } from "./oauth";
import { org } from "./org";
import { os } from "./os";
import { parity } from "./parity";
import { passkey } from "./passkey";
import { people } from "./people";
import { ping } from "./ping";
import { plan } from "./plan";
import { port } from "./port";
import { privacy } from "./privacy";
import { prob } from "./prob";
import { pw } from "./pw";
import { quality } from "./quality";
import { queue } from "./queue";
import { raid } from "./raid";
import { read } from "./read";
import { rec } from "./rec";
import { recon } from "./recon";
import { recov } from "./recov";
import { report } from "./report";
import { rights } from "./rights";
import { risk } from "./risk";
import { rule } from "./rule";
import { safe } from "./safe";
import { scope } from "./scope";
import { search } from "./search";
import { sensor } from "./sensor";
import { sess } from "./sess";
import { sign } from "./sign";
import { sort } from "./sort";
import { speed } from "./speed";
import { sql } from "./sql";
import { sqli } from "./sqli";
import { ssrf } from "./ssrf";
import { stack } from "./stack";
import { state } from "./state";
import { stats } from "./stats";
import { std } from "./std";
import { stock } from "./stock";
import { str } from "./str";
import { strat } from "./strat";
import { subnet } from "./subnet";
import { supply } from "./supply";
import { sym } from "./sym";
import { table } from "./table";
import { tcp } from "./tcp";
import { tech } from "./tech";
import { testLesson } from "./test";
import { tier } from "./tier";
import { tls } from "./tls";
import { tree } from "./tree";
import { tx } from "./tx";
import { ui } from "./ui";
import { varLesson } from "./var";
import { ver } from "./ver";
import { virus } from "./virus";
import { vm } from "./vm";
import { vpn } from "./vpn";
import { wifi } from "./wifi";
import { xss } from "./xss";
import { zt } from "./zt";

/** 話の記号と原稿。話を足すときは、outline.ts とここに足す。 */
export const LESSON_SOURCES: Record<LessonId, LessonSource> = {
  bit,
  hex,
  neg,
  float,
  logic,
  gate,
  cpu,
  mem,
  io,
  os,
  vm,
  file,
  var: varLesson,
  loop,
  stack,
  list,
  search,
  tree,
  graph,
  bigo,
  sort,
  rec,
  str,
  compile,
  ip,
  layer,
  tcp,
  subnet,
  mac,
  parity,
  speed,
  wifi,
  port,
  http,
  ping,
  table,
  er,
  norm,
  sql,
  tx,
  recov,
  dwh,
  media,
  stats,
  prob,
  ml,
  llm,
  avail,
  safe,
  raid,
  tier,
  cloud,
  queue,
  sensor,
  itil,
  ver,
  move,
  cia,
  sym,
  mode,
  hash,
  sign,
  cert,
  key,
  tls,
  pw,
  auth,
  oauth,
  passkey,
  recon,
  sqli,
  xss,
  csrf,
  sess,
  ssrf,
  bof,
  dnsp,
  ddos,
  mail,
  mal,
  aiatk,
  fw,
  virus,
  inc,
  report,
  zt,
  vpn,
  risk,
  test: testLesson,
  rule,
  insider,
  supply,
  read,
  dev,
  draw,
  state,
  mod,
  ui,
  quality,
  agile,
  api,
  scope,
  cp,
  people,
  evm,
  bep,
  books,
  stock,
  strat,
  market,
  tech,
  org,
  bpr,
  plan,
  biz,
  law,
  rights,
  privacy,
  crime,
  ethics,
  audit,
  std,
};
