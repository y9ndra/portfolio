import Desk from "../../my-desk/Desk";

export default async function DeskPreview({searchParams}:{
  searchParams: Promise<{item?:string; theme?:string}>;
}){
  const {item,theme}=await searchParams;
  return <Desk initialItem={item} initialDark={theme!=="light"}/>;
}
