import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { SearchParamRecord } from "@/lib/modules/query";
import { boundedPage, firstParam, positiveInteger } from "@/lib/modules/query";
import { deduplicateSelectOptions } from "@/lib/modules/options";
export type YouthQuery = { search:string; district:string; page:number; pageSize:number };
export function parseYouthQuery(p:SearchParamRecord):YouthQuery{return{search:firstParam(p.search).trim(),district:firstParam(p.district),page:boundedPage(firstParam(p.page)),pageSize:Math.min(50,positiveInteger(firstParam(p.pageSize),10))};}
function where(q:YouthQuery):Prisma.YouthCenterWhereInput{return{district:q.district||undefined,OR:q.search?[{name:{contains:q.search}},{code:{contains:q.search}},{district:{contains:q.search}}]:undefined};}
export async function getYouthCenters(q:YouthQuery){const filter=where(q);const [total,items,districts,chart]=await Promise.all([prisma.youthCenter.count({where:filter}),prisma.youthCenter.findMany({where:filter,orderBy:{district:"asc"},skip:(q.page-1)*q.pageSize,take:q.pageSize}),prisma.youthCenter.findMany({distinct:["district"],select:{district:true},orderBy:{district:"asc"}}),prisma.youthCenter.findMany({where:filter,select:{name:true,participantCount:true},orderBy:{participantCount:"desc"}})]);const totalPages=Math.max(1,Math.ceil(total/q.pageSize));return{items,filters:{districts:deduplicateSelectOptions(districts.map(x=>({label:x.district,value:x.district})))},chart:chart.map(x=>({name:x.name.replace(" Gençlik Merkezi",""),value:x.participantCount})),pagination:{page:Math.min(q.page,totalPages),pageSize:q.pageSize,total,totalPages}};}
export async function getAllYouthCenters(q:YouthQuery){return prisma.youthCenter.findMany({where:where(q),orderBy:{district:"asc"}});}
