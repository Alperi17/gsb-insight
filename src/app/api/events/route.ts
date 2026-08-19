import { NextRequest } from "next/server";import { apiFailure,apiSuccess } from "@/lib/api/response";import { getEvents,parseEventQuery } from "@/lib/events/service";
export const dynamic="force-dynamic";export async function GET(r:NextRequest){try{return apiSuccess(await getEvents(parseEventQuery(Object.fromEntries(r.nextUrl.searchParams))))}catch(e){return apiFailure(e)}}
