import { v2 as cloudinary, UploadStream } from "cloudinary";
import { NextRequest , NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { resolve } from "path";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET, // Click 'View API Keys' above to copy your API secret
});

interface CloudinaryUploadResult{
    public_id: string;
    [key : string] : any;
}

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth();
        if(!userId){
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File || null;

        if(!file){
            return NextResponse.json(
                { message: "File is required" },
                { status: 400 }
            );
        }

        //this is very important to convert file to buffer
        //after this we can upload buffer to cloudinary
        //anything can be uploaded to cloudinary as buffer
        const byte = await file.arrayBuffer();
        const buffer = Buffer.from(byte);

        const result = await new Promise<CloudinaryUploadResult>((resolve, reject)=>{
            const uploadStream = cloudinary.uploader.upload_stream(
                {folder : "next-cloudinary-uploads"},
                (error , result)=>{
                    if(error) reject(error);
                    else resolve(result as CloudinaryUploadResult);
                }
            )
            uploadStream.end(buffer);
        })
         
     return NextResponse.json({publicId : result.public_id} , {status :200});
        
    } catch (error) {
        console.log("image upload failed" , error);
        return NextResponse.json(
            {
                message : "Image upload failed",
                error
            },
            { status : 500  
            }
        )
        
    }
}