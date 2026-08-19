import { NextRequest } from "next/server";import { apiFailure,apiSuccess } from "@/lib/api/response";import { getYouthCenters,parseYouthQuery } from "@/lib/youth-centers/service";
export const dynamic="force-dynamic";export async function GET(r:NextRequest){try{return apiSuccess(await getYouthCenters(parseYouthQuery(Object.fromEntries(r.nextUrl.searchParams))))}catch(e){return apiFailure(e)}}
