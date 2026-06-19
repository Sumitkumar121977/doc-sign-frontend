// Dashboard.jsx
import { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard(){
  const [docs,setDocs]=useState([]);

  useEffect(()=>{
    axios.get("http://localhost:5000/api/docs",{
      headers:{Authorization:localStorage.getItem("token")}
    }).then(res=>setDocs(res.data));
  },[]);

  return (
    <div>
      {docs.map(d=>(
        <div key={d._id}>
          {d.filePath} - {d.status}
        </div>
      ))}
    </div>
  );
}