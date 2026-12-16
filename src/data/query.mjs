import { previewMaxBytes } from "./content-limits.mjs";

export const query = `{
 "categories":*[_type=="category"]|order(position asc,name asc){name,slug},
 "courses":*[_type=="course"]|order(position asc,name asc){
   "id":slug.current,name,kind,price,"category":category->name,description,descriptionEn,
   components,componentsEn,badge,tags,facilities,facilitiesEn,"gallery":gallery[].asset->url
 },
 "bundles":*[_type=="bundle"]{"id":_id,label,price,"first":first->slug.current,"second":second->slug.current},
 "settings":*[_id=="storefront"][0]{
   whatsapp,instagram,facilities,facilitiesEn,steps,faq,
   "heroes":heroes[]{title,titleEn,text,textEn,style,"photo":photo.asset->url,"course":course->slug.current},
   "picks":picks[]->slug.current,
   "home":home{
     selectionsReady,
     "videos":videos{hidden,title,titleEn,"courses":courses[]->slug.current},
     "christmas":christmas{hidden,title,titleEn,"courses":courses[]->slug.current},
     "latest":latest{hidden,title,titleEn,"courses":courses[]->slug.current},
     "bundles":bundles{hidden,title,titleEn,"offer":offer->_id,"product":product->slug.current},
     "reviews":reviews{
       hidden,title,titleEn,
       "items":items[defined(photo.asset)]{
         "src":photo.asset->url,text,
         "width":photo.asset->metadata.dimensions.width,
         "height":photo.asset->metadata.dimensions.height
       }
     }
   }
 }
}`;

export const seoQuery = `{
 "categories":*[_type=="category"&&defined(slug.current)]{
   slug,"updatedAt":_updatedAt,
   "seo":seo{title,description,noIndex,"image":image.asset->url}
 },
 "courses":*[_type=="course"&&defined(slug.current)]{
   "id":slug.current,"galleryAlts":gallery[].alt,"updatedAt":_updatedAt,
   "seo":seo{title,description,noIndex,"image":image.asset->url}
 },
 "storefront":*[_id=="storefront"][0]{
   "updatedAt":_updatedAt,
   "seo":seo{title,description,noIndex,"image":image.asset->url}
 }
}`;

export const previewQuery = `
  *[_type == "course" && defined(slug.current) && defined(previewVideo.asset->url)
    && previewVideo.asset->mimeType == "video/mp4" && previewVideo.asset->size <= ${previewMaxBytes}]{
    "id":slug.current,
    "src":previewVideo.asset->url,
    "poster":previewVideo.poster.asset->url
  }
`;
