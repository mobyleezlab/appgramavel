import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ChevronDown, ChevronUp, MapPin, Star, Loader2, Search, Coffee, Trees, Heart, ArrowRight, Route } from "lucide-react";
import { GlobalHeader } from "@/components/layout/GlobalHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Seo } from "@/components/Seo";
import { recommendPlaces, type RecommendedPlace } from "@/services/recommendations";
import { cn } from "@/lib/utils";

const IDEAS = [
  { icon: Coffee, label: "Café", text: "Procuro um café tranquilo para relaxar em Gramado ou Canela." },
  { icon: Trees, label: "Natureza", text: "Quero passear na natureza com minha família em Gramado ou Canela." },
  { icon: Heart, label: "A dois", text: "Procuro um lugar romântico para um encontro a dois em Gramado ou Canela." },
];

function PlaceRecommendation({ place, itinerary = false }: { place: RecommendedPlace; itinerary?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const reasonRef = useRef<HTMLParagraphElement>(null);
  const [canExpand, setCanExpand] = useState(false);

  useEffect(() => {
    const element = reasonRef.current;
    if (!element) return;
    const measure = () => setCanExpand(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [place.reason]);

  return (
    <article className="overflow-hidden rounded-card border border-border bg-card shadow-card">
      <Link to={`/estabelecimento/${encodeURIComponent(place.slug)}`} aria-label={`Conhecer ${place.name}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        {place.image_url && !imageFailed ? (
          <img src={place.image_url} alt={place.name} width={640} height={480} loading="lazy" onError={() => setImageFailed(true)} className="aspect-[4/3] w-full object-cover" />
        ) : (
          <div className="aspect-[4/3] flex items-center justify-center bg-secondary"><MapPin aria-hidden="true" className="h-10 w-10 text-primary" /></div>
        )}
      </Link>
      <div className="space-y-4 p-4">
        <div className="space-y-3">
          <h3 className="text-title-sm break-words"><Link to={`/estabelecimento/${encodeURIComponent(place.slug)}`} className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{place.name}</Link></h3>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary" className="max-w-full rounded-control text-caption font-medium whitespace-normal break-words">{place.category}</Badge>
            {(place.total_reviews ?? 0) > 0 && place.rating != null ? (
              <p className="flex shrink-0 items-center gap-1 text-caption"><Star aria-hidden="true" className="h-4 w-4 fill-rating text-rating" /><span className="font-semibold">{place.rating.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span><span className="text-muted-foreground">({place.total_reviews})</span></p>
            ) : <span className="shrink-0 text-caption text-muted-foreground">Sem avaliações</span>}
          </div>
          {place.address && <p className="flex items-start gap-1 text-caption text-muted-foreground"><MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" /><span className="break-words">{place.address}</span></p>}
        </div>
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-caption font-semibold text-foreground">{itinerary ? "Nesta parada" : "Combina com seu passeio"}</p>
          <p ref={reasonRef} className={cn("text-body text-muted-foreground break-words", !expanded && "line-clamp-3")}>{place.reason}</p>
          {(canExpand || expanded) && <Button type="button" variant="ghost" aria-expanded={expanded} className="-ml-4 min-h-12 text-caption text-primary" onClick={() => setExpanded(!expanded)}>{expanded ? "Ler menos" : "Ler mais"}{expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}</Button>}
        </div>
        <Button asChild variant="outline" className="min-h-12 w-full justify-between text-body"><Link to={`/estabelecimento/${encodeURIComponent(place.slug)}`}>Conhecer o lugar<ArrowUpRight aria-hidden="true" /></Link></Button>
      </div>
    </article>
  );
}

export default function Recommendations() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get("modo") === "roteiro" ? "itinerary" : "places";
  const [resultMode, setResultMode] = useState<"places" | "itinerary">("places");
  const [preferences, setPreferences] = useState("");
  const [results, setResults] = useState<RecommendedPlace[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading || preferences.trim().length < 5) return;
    const request = new AbortController();
    controller.current = request;
    setLoading(true); setError(""); setResults(null);
    try {
      const places = await recommendPlaces(preferences.trim(), request.signal, mode);
      if (!request.signal.aborted) { setResults(places); setResultMode(mode); }
    } catch (err) {
      if (!request.signal.aborted) setError(err instanceof Error ? err.message : "Não foi possível gerar sugestões.");
    } finally {
      if (controller.current === request) { setLoading(false); controller.current = null; }
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Seo title="Lugares e roteiros para você — Gramável" description="Encontre lugares e monte um passeio por Gramado e Canela com suas preferências." path="/map/para-voce" />
      <GlobalHeader showBack title="Para você" />
      <main className="max-w-2xl mx-auto px-4 pt-24 pb-[calc(3rem+env(safe-area-inset-bottom))] space-y-6">
        <div className="space-y-2">
          <p className="flex items-center gap-1 text-caption text-muted-foreground"><MapPin aria-hidden="true" className="h-4 w-4 text-primary" />Gramado e Canela</p>
          <h1 className="text-headline">Seu próximo passeio</h1>
          <p className="text-body text-muted-foreground">Conte o que tem em mente. Encontre um lugar que combine com seu dia.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div role="group" aria-label="Tipo de sugestão" className="grid grid-cols-2 gap-1 rounded-control bg-secondary p-1">
            <Button type="button" variant="ghost" disabled={loading} aria-pressed={mode === "places"} className={cn("min-h-12", mode === "places" && "bg-card shadow-sm text-primary")} onClick={() => { const next = new URLSearchParams(searchParams); next.delete("modo"); setSearchParams(next); }}><MapPin aria-hidden="true" />Lugares</Button>
            <Button type="button" variant="ghost" disabled={loading} aria-pressed={mode === "itinerary"} className={cn("min-h-12", mode === "itinerary" && "bg-card shadow-sm text-primary")} onClick={() => { const next = new URLSearchParams(searchParams); next.set("modo", "roteiro"); setSearchParams(next); }}><Route aria-hidden="true" />Roteiro</Button>
          </div>
          <Label htmlFor="preferences" className="sr-only">O que você procura?</Label>
          <Textarea id="preferences" aria-describedby="preferences-privacy preferences-count" value={preferences} onChange={(e) => setPreferences(e.target.value)} maxLength={1000} rows={3} disabled={loading} placeholder={mode === "itinerary" ? "Uma tarde em Gramado, com café e natureza, a dois…" : "Um café tranquilo em Canela, que aceite pets…"} className="h-28 resize-none rounded-tile bg-card p-4 text-base" />
          <div className="flex justify-between gap-2 text-caption text-muted-foreground"><span id="preferences-privacy">Não inclua informações pessoais.</span><span id="preferences-count" className="shrink-0 tabular-nums">{preferences.length}/1000</span></div>
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide" role="group" aria-label="Ideias para seu passeio">
            {IDEAS.map(({ icon: Icon, label, text }) => <Button key={label} type="button" variant="ghost" aria-pressed={preferences === text} disabled={loading} className={cn("min-h-12 shrink-0 rounded-control px-4 text-body", preferences === text ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground")} onClick={() => setPreferences(preferences === text ? "" : text)}><Icon aria-hidden="true" />{label}</Button>)}
          </div>
          {loading ? <div className="flex gap-2">
            <Button disabled className="min-h-12 flex-1 text-body"><Loader2 aria-hidden="true" className="animate-spin" />{mode === "itinerary" ? "Montando roteiro…" : "Buscando lugares…"}</Button>
            <Button type="button" variant="outline" className="min-h-12" onClick={() => { controller.current?.abort(); controller.current = null; setLoading(false); }}>Cancelar</Button>
          </div> : <Button type="submit" disabled={preferences.trim().length < 5} className="w-full min-h-12 justify-between text-base">{mode === "itinerary" ? "Montar meu roteiro" : "Encontrar lugares"}<ArrowRight aria-hidden="true" /></Button>}
        </form>
        {error && <div role="alert" className="space-y-3 border-l-4 border-destructive pl-4"><p className="text-sm text-destructive">{error}</p><Button asChild variant="outline" className="min-h-12"><Link to="/map"><MapPin />Explorar no mapa</Link></Button></div>}
        <section aria-live="polite" aria-busy={loading} className="space-y-4">
          {loading && <><p className="text-body text-muted-foreground" role="status">Buscando lugares para o seu passeio…</p>{[1, 2, 3].map((i) => <div key={i} className="overflow-hidden rounded-card border border-border"><Skeleton className="aspect-[4/3] w-full rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-5 w-2/3 rounded-tile" /><div className="flex justify-between gap-3"><Skeleton className="h-6 w-24 rounded-control" /><Skeleton className="h-5 w-16 rounded-tile" /></div><Skeleton className="h-4 w-3/4 rounded-tile" /><div className="space-y-2 border-t border-border pt-4"><Skeleton className="h-4 w-1/2 rounded-tile" /><Skeleton className="h-16 w-full rounded-tile" /></div><Skeleton className="h-12 w-full rounded-control" /></div></div>)}</>}
          {results && results.length > 0 && <>
            <div className="flex items-baseline justify-between gap-3 border-t border-border pt-6"><h2 className="text-title">{resultMode === "itinerary" ? "Seu roteiro de passeio" : "Para o seu dia"}</h2><span className="text-caption text-muted-foreground">{results.length} {resultMode === "itinerary" ? results.length === 1 ? "parada" : "paradas" : results.length === 1 ? "lugar" : "lugares"}</span></div>
            {resultMode === "itinerary" ? <ol className="space-y-6">{results.map((place, index) => <li key={place.id} className="space-y-3"><div className="flex items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-body font-semibold">{index + 1}</span><span className="text-caption font-medium text-muted-foreground">{index === 0 ? "Comece por aqui" : "Próxima parada"}</span></div><PlaceRecommendation place={place} itinerary /></li>)}</ol> : results.map((place) => <PlaceRecommendation key={place.id} place={place} />)}
            <p className="text-caption text-muted-foreground">Sugestões por IA. Confirme preços e disponibilidade com o estabelecimento.</p>
          </>}
          {results?.length === 0 && <div className="py-12 text-center text-muted-foreground space-y-3"><Search aria-hidden="true" className="w-12 h-12 mx-auto" /><h2 className="text-title-sm text-foreground">Nenhuma combinação encontrada</h2><p className="text-body">Tente outras preferências ou descubra lugares no mapa.</p><Button asChild variant="outline" className="min-h-12"><Link to="/map"><MapPin aria-hidden="true" />Explorar lugares</Link></Button></div>}
        </section>
      </main>
      <BottomNav />
    </div>
  );
}