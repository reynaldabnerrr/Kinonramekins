export const query = `{
 "categories":*[_type=="category"]|order(position asc,name asc){name,slug},
 "courses":*[_type=="course"]|order(position asc,name asc){
   "id":slug.current,name,kind,price,"category":category->name,description,descriptionEn,
   components,componentsEn,badge,tags,facilities,facilitiesEn,"gallery":gallery[].asset->url
 },
 "bundles":*[_type=="bundle"]{label,price,"first":first->slug.current,"second":second->slug.current},
 "settings":*[_id=="storefront"][0]{
   whatsapp,instagram,facilities,facilitiesEn,steps,faq,
   "heroes":heroes[]{title,titleEn,text,textEn,style,"photo":photo.asset->url,"course":course->slug.current},
   "picks":picks[]->slug.current
 }
}`;
