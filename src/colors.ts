import type {Category} from './model.ts';
export const CATEGORY_PALETTE=['#2563EB','#EA580C','#15803D','#EAB308','#DC2626','#7C3AED','#0F766E','#DB2777','#475569','#0891B2','#9333EA','#92400E'] as const;
export function validColor(value:unknown):value is string{return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);}
// After the curated palette, generate distinct RGB values in a deterministic order.
function extraColor(index:number):string{
 return '#'+((Math.imul(index+1,0x9E3779)+0x345678)&0xFFFFFF).toString(16).padStart(6,'0').toUpperCase();
}
function defaultColor(index:number):string{
 if(index<CATEGORY_PALETTE.length)return CATEGORY_PALETTE[index];
 const reserved=new Set<string>(CATEGORY_PALETTE);let count=CATEGORY_PALETTE.length;
 for(let i=0;;i++){const c=extraColor(i);if(reserved.has(c))continue;if(count++===index)return c;}
}
export function categoryColor(categories:readonly Category[],id:string):string{
 const i=categories.findIndex(c=>c.id===id);if(i<0)return '#475569';
 return categories[i].color??defaultColor(i);
}
export function nextCategoryColor(categories:readonly Category[]):string{
 const used=new Set(categories.map(c=>categoryColor(categories,c.id).toUpperCase()));
 for(let i=0;;i++){const color=defaultColor(i);if(!used.has(color))return color;}
}
export function textColor(color:string):'#000000'|'#FFFFFF'{
 if(!validColor(color))return '#FFFFFF';
 const linear=(v:number)=>{const x=v/255;return x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4;};
 const l=0.2126*linear(parseInt(color.slice(1,3),16))+0.7152*linear(parseInt(color.slice(3,5),16))+0.0722*linear(parseInt(color.slice(5,7),16));
 return (l+0.05)/0.05>=1.05/(l+0.05)?'#000000':'#FFFFFF';
}
export function colorStyle(color:string){const background=validColor(color)?color:'#475569';return {background,color:textColor(background)};}
export function categoryStyle(categories:readonly Category[],id:string){return colorStyle(categoryColor(categories,id));}
