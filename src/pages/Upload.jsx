// Upload.jsx
import axios from "axios";

export default function Upload(){
  const uploadFile = async (e)=>{
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    await axios.post("http://localhost:5000/api/docs/upload", formData, {
      headers:{ Authorization: localStorage.getItem("token") }
    });
  };

  return <input type="file" onChange={uploadFile} />;
}