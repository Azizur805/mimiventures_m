// export const uploadToCloudinary = async (pics:any) => {

//     const cloud_name="de3qi8hyu"
//     const upload_preset="mimi_upload"
    
//     if (pics) {
      
//       const data = new FormData();
//       data.append("file", pics);
//       data.append("upload_preset", upload_preset);
//       data.append("cloud_name", cloud_name);
  
//       const res = await 
//       fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`, {
//         method: "post",
//         body: data,
//       })
        
//         const fileData=await res.json();
//         console.log("url : ", fileData);
//         return fileData.url
  
//     } else {
//       console.log("error");
//     }
//   };

export const uploadToCloudinary = async (pics: any) => {
  const cloud_name = "de3qi8hyu";
  const upload_preset = "mimi_upload";

  if (!pics) {
    console.log("No file provided to uploadToCloudinary");
    return null;
  }

  console.log("Uploading File:", pics); // फाइल चेक
  const data = new FormData();
  data.append("file", pics);
  data.append("upload_preset", upload_preset);
  data.append("cloud_name", cloud_name);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`, {
      method: "post",
      body: data,
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error("Cloudinary Error:", errorData);
      throw new Error(`Upload failed: ${errorData.message || res.statusText}`);
    }

    const fileData = await res.json();
    console.log("Full Cloudinary Response:", fileData); // Log full response for debugging
    return fileData; // Return entire object including public_id
  } catch (error) {
    console.error("Upload Error:", error);
    return null;
  }
};