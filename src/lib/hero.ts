/** Ano de fundação: base de "{anos}" nos textos do topo e da seção História. */
export const FOUNDED = 1942;

/** Idade do Clube no ano corrente. */
export const clubYears = (now = new Date()) => now.getFullYear() - FOUNDED;

/** Textos do topo vêm do cadastro; "{anos}" vira a idade do Clube, para não ficar desatualizado. */
export const fillYears = (text: string) => text.replaceAll("{anos}", String(clubYears()));

/**
 * Script que roda antes da primeira pintura: sorteia a ordem das fotos (Fisher–Yates) e grava em
 * <html data-hero>. Assim a foto sorteada já aparece no primeiro quadro, mesmo com a página em cache (ISR).
 */
export const heroOrderScript = (n: number) =>
  `(function(){try{var a=[],i,j,t;for(i=0;i<${n};i++)a.push(i);for(i=a.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t}var h=document.documentElement;h.setAttribute('data-hero',a.join(','));h.setAttribute('data-hero-first',a[0])}catch(e){}})()`;
