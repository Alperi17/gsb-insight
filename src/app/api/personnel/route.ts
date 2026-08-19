import { NextRequest } from "next/server";import { apiFailure,apiSuccess } from "@/lib/api/response";import { getPersonnel,parsePersonnelQuery } from "@/lib/personnel/service";
export const dynamic="force-dynamic";export async function GET(r:NextRequest){try{return apiSuccess(await getPersonnel(parsePersonnelQuery(Object.fromEntries(r.nextUrl.searchParams))))}catch(e){return apiFailure(e)}}
