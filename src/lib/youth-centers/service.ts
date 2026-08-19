import "server-only";
import type { Prisma, YouthCenter } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { SearchParamRecord } from "@/lib/modules/query";
import { boundedPage, firstParam, positiveInteger } from "@/lib/modules/query";
import { deduplicateSelectOptions } from "@/lib/modules/options";
import { parseSort, sortRows, type SortOrder } from "@/lib/modules/sorting";
export type YouthQuery = { search:string; district:string; page:number; pageSize:number; sort:string; order:SortOrder };
export function parseYouthQuery(p:SearchParamRecord):YouthQuery{return{search:firstParam(p.search).trim(),district:firstParam(p.district),page:boundedPage(firstParam(p.page)),pageSize:Math.min(50,positiveInteger(firstParam(p.pageSize),10)),...parseSort(p,["name","district","capacity","activityCount","participantCount","activityRoomCount"])};}
function where(q:YouthQuery):Prisma.YouthCenterWhereInput{return{district:q.district||undefined,OR:q.search?[{name:{contains:q.search}},{code:{contains:q.search}},{district:{contains:q.search}}]:undefined};}
type YouthRow=YouthCenter;
function sortYouth(items:YouthRow[],q:YouthQuery){const selectors:Record<string,(row:YouthRow)=>string|number>={name:x=>x.name,district:x=>x.district,capacity:x=>x.capacity,activityCount:x=>x.activityCount,participantCount:x=>x.participantCount,activityRoomCount:x=>x.activityRoomCount};return q.sort?sortRows(items,selectors[q.sort]!,q.order):items;}
export async function getYouthCenters(q:YouthQuery){const filter=where(q);const [records,districts,chart]=await Promise.all([prisma.youthCenter.findMany({where:filter,orderBy:{district:"asc"}}),prisma.youthCenter.findMany({distinct:["district"],select:{district:true},orderBy:{district:"asc"}}),prisma.youthCenter.findMany({where:filter,select:{name:true,participantCount:true},orderBy:{participantCount:"desc"}})]);const sorted=sortYouth(records,q);const total=sorted.length;const totalPages=Math.max(1,Math.ceil(total/q.pageSize));const page=Math.min(q.page,totalPages);return{items:sorted.slice((page-1)*q.pageSize,page*q.pageSize),filters:{districts:deduplicateSelectOptions(districts.map(x=>({label:x.district,value:x.district})))},chart:chart.map(x=>({name:x.name.replace(" Gençlik Merkezi",""),value:x.participantCount})),pagination:{page,pageSize:q.pageSize,total,totalPages}};}
export async function getAllYouthCenters(q:YouthQuery){const items=await prisma.youthCenter.findMany({where:where(q),orderBy:{district:"asc"}});return sortYouth(items,q);}
