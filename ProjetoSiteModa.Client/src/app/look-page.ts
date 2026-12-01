import { LookPrices } from './look-prices';
import { LookGallery } from './look-gallery';
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { LooksService } from './looks.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Look } from './look';
@Component({selector:'clama-look',imports:[RouterLink, LookGallery, LookPrices],template:`
<section class="section look-page">
<a routerLink="/colecao" class="text-link"><svg class="link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M14 8H2m5-5L2 8l5 5" /></svg> Voltar à coleção</a>
@if(loading()){<p role="status">Carregando look…</p>}
@if(error()){<h1>{{notFound() ? 'Look não encontrado.' : 'Não foi possível carregar o look.'}}</h1><p>{{notFound() ? 'Explore os seis momentos da coleção.' : 'Verifique sua conexão e tente novamente.'}}</p>@if(!notFound()){<button class="outline-link dark" (click)="carregar()">Tentar novamente</button>}}
@if(look(); as p){
<div class="detail-heading"><p class="eyebrow">A COLEÇÃO / 0{{p.id}} DE 06</p><h1>{{p.nome}}</h1><p>{{p.frase}}</p></div>
<div class="detail-product">
<div class="detail-product-images">
@if(p.imagens?.length){<div class="detail-gallery"><clama-look-gallery [look]="p" /></div>}@else{<div class="detail-photos"><figure><div class="image-space" [style.--look-color]="p.cor"><span class="image-label">FOTOGRAFIA FRONTAL A INSERIR</span></div><figcaption>01 — Frente</figcaption></figure><figure><div class="image-space" [style.--look-color]="p.cor"><span class="image-label">FOTOGRAFIA TRASEIRA A INSERIR</span></div><figcaption>02 — Costas</figcaption></figure></div>
}
</div>
@if(p.pecas?.length || p.fichasTecnicas?.length){<aside class="detail-product-prices" aria-label="Informações das peças">
@if(p.pecas?.length){<h2>Peças e preços</h2><clama-look-prices [pecas]="p.pecas" />}
@if(p.fichasTecnicas?.length){<section class="technical-sheets" aria-labelledby="technical-sheets-title"><h2 id="technical-sheets-title">Fichas técnicas</h2><p>Materiais, medidas e construção de cada peça.</p><ul>
@for(ficha of p.fichasTecnicas; track ficha.src){<li><h3>{{ficha.nome}}</h3><div class="technical-sheet-actions"><a [href]="ficha.src" target="_blank" rel="noopener" [attr.aria-label]="'Abrir ficha técnica de ' + ficha.nome + ' em PDF (nova aba)'">Abrir PDF <span aria-hidden="true">↗</span></a><a [href]="ficha.src" download [attr.aria-label]="'Baixar ficha técnica de ' + ficha.nome + ' em PDF'">Baixar</a></div></li>}
</ul></section>}
</aside>}
</div>
<div class="detail-copy"><div><p class="eyebrow">A IDEIA POR TRÁS DA PEÇA</p><h2>Uma forma de<br><em>dizer.</em></h2></div><div><h3>Conceito e inspiração</h3><p>{{p.conceito}}</p><h3>Significado simbólico</h3><p>{{p.simbolismo}}</p><p class="editor-note">Leitura conceitual proposta para o site, sujeita à validação da equipe CLAMA.</p>@if(!p.fichasTecnicas?.length){<details><summary>Materiais e técnicas</summary><p>A ficha técnica desta peça será incluída pela equipe da coleção.</p></details><details><summary>Detalhes da construção</summary><p>Os detalhes de modelagem, acabamentos e processo serão incluídos junto às imagens da peça.</p></details>}</div></div>
<div class="look-next"><a routerLink="/colecao">Todos os looks</a><a [routerLink]="['/colecao',proximo(p.id)]">{{p.id === 6 ? 'Voltar a Dor' : 'Próximo momento'}} <svg class="link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 8h12M9 3l5 5-5 5" /></svg></a></div>
}
</section>`})
export class LookPage {
 private readonly catalogo = inject(LooksService);
 private readonly http = inject(HttpClient);
 private registrado = false;
 private readonly route = inject(ActivatedRoute);
 private readonly title = inject(Title);
 readonly look = signal<Look|null>(null);
 readonly loading = signal(true);
 readonly error = signal(false);
 readonly notFound = signal(false);
 constructor(){this.route.paramMap.pipe(tap(()=>this.reset()),switchMap(params=>this.request(params.get('slug') || '')),takeUntilDestroyed()).subscribe(p=>this.receber(p));}
 private reset(){this.registrado=false;this.loading.set(true);this.error.set(false);this.notFound.set(false);this.look.set(null);}
 private request(slug:string){return this.catalogo.obter(slug).pipe(catchError((e:HttpErrorResponse)=>{this.error.set(true);this.notFound.set(e.status === 404);return of(null);}));}
 private receber(p:Look|null){this.look.set(p);this.loading.set(false);this.title.setTitle(p ? p.nome+' — CLAMA' : 'A coleção — CLAMA');if(p && !this.registrado){this.registrado=true;this.http.post<void>('/api/acessos/'+encodeURIComponent(p.slug),null).subscribe({error:()=>{}});}}
 carregar(){this.reset();this.request(this.route.snapshot.paramMap.get('slug') || '').subscribe(p=>this.receber(p));}
 proximo(id:number){return ['dor','danos','culpa','resistencia','heranca','libertacao'][id % 6];}
}
