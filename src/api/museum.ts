import type {Artwork} from "../types/artwork";
const API="https://openaccess-api.clevelandart.org/api/artworks/";
function normalize(x:any):Artwork{
 const creators=Array.isArray(x.creators)?x.creators.map((c:any)=>c.description||c.name).filter(Boolean):[];
 return {id:Number(x.id),title:x.title||"Untitled artwork",creator:creators.join(", ")||"Unknown artist",
 date:x.creation_date||undefined,medium:x.technique||undefined,description:x.description||undefined,
 imageUrl:x.images?.web?.url||x.images?.print?.url||undefined};
}
export async function searchArtworks(query:string,skip=0){
 const params=new URLSearchParams({q:query.trim()||"art",has_image:"1",cc0:"",skip:String(skip),limit:"20",fields:"id,title,creators,creation_date,technique,description,images"});
 const res=await fetch(`${API}?${params}`);
 if(!res.ok)throw new Error(`Museum API error ${res.status}`);
 const json=await res.json();return (json.data||[]).map(normalize) as Artwork[];
}