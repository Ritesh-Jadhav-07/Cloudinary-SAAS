import { NextRequest , NextResponse } from "next/server";
import prisma from "@/lib/prisma";


export async function GET(request: NextRequest) {
    try {
        const response = await prisma.video.findMany({
            orderBy : {createdAt : 'desc'}
        });
        return NextResponse.json(response, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Error Fetching videos" }, { status: 500 });
    }finally {
        await prisma.$disconnect();
    }
}