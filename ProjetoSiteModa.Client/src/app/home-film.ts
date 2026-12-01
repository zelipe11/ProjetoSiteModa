import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';

@Component({selector:'clama-home-film',template:`
<section class="section home-film" aria-labelledby="home-film-title">
 <div class="section-top"><p class="eyebrow">A COLEÇÃO EM MOVIMENTO</p><span>MODA · MEMÓRIA · EXPRESSÃO</span></div>
 <h2 id="home-film-title">Vozes que<br><em>ganham movimento.</em></h2>
 <div class="home-film-player" [class.home-film-mobile]="mobile()">
  <video #filme [src]="fonte()" [poster]="poster()" [autoplay]="!reduzirMovimento" loop muted [muted]="silenciado()" playsinline preload="metadata" aria-label="Filme da coleção CLAMA" (play)="tocando.set(true)" (pause)="tocando.set(false)" (volumechange)="silenciado.set(filme.muted)" (error)="tocando.set(false)"></video>
  <div class="home-film-controls" role="group" aria-label="Controles do filme">
   <button type="button" (click)="alternarReproducao(filme)" [attr.aria-label]="tocando() ? 'Pausar vídeo' : 'Reproduzir vídeo'" [attr.title]="tocando() ? 'Pausar vídeo' : 'Reproduzir vídeo'">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">@if(tocando()){<path d="M8 5v14M16 5v14" />}@else{<path d="m8 5 11 7-11 7Z" />}</svg>
   </button>
   <button type="button" (click)="alternarSom(filme)" [attr.aria-label]="silenciado() ? 'Ativar som' : 'Silenciar vídeo'" [attr.title]="silenciado() ? 'Ativar som' : 'Silenciar vídeo'" [attr.aria-pressed]="!silenciado()">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5 6 9H3v6h3l5 4Z" />@if(silenciado()){<path d="m16 9 6 6m0-6-6 6" />}@else{<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />}</svg>
   </button>
  </div>
 </div>
</section>
`})
export class HomeFilm {
 private readonly janela = inject(DOCUMENT).defaultView;
 readonly mobile = signal(this.janela?.matchMedia('(max-width: 750px)').matches ?? false);
 readonly reduzirMovimento = this.janela?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? true;
 readonly silenciado = signal(true);
 readonly tocando = signal(false);
 readonly fonte = computed(() => this.mobile() ? 'videos/home/clama-1870-mobile.mp4' : 'videos/home/clama-1806-desktop.mp4');
 readonly poster = computed(() => this.mobile() ? 'videos/home/clama-1870-poster.jpg' : 'videos/home/clama-1806-poster.jpg');
 constructor(){
  const media = this.janela?.matchMedia('(max-width: 750px)');
  const atualizar = () => {this.silenciado.set(true);this.tocando.set(false);this.mobile.set(media?.matches ?? false);};
  media?.addEventListener('change', atualizar);
  inject(DestroyRef).onDestroy(() => media?.removeEventListener('change', atualizar));
 }
 alternarSom(video: HTMLVideoElement){video.muted = !video.muted;this.silenciado.set(video.muted);}
 alternarReproducao(video: HTMLVideoElement){if(video.paused){void video.play().catch(() => this.tocando.set(false));}else{video.pause();}}
}
