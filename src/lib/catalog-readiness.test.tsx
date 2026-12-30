import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { catalogEntries, catalogReadinessLabel } from './catalog'
import { filterCatalog, parseCatalogFilters, catalogQuery } from './catalog-search'
import { CatalogCard } from '@/components/catalog-card'

it('separates completed pages, partial worlds and introductions',()=>{
  const entries=catalogEntries()
  const ready=filterCatalog(entries,{readyWorld:true})
  expect(ready.map(e=>e.workId).sort()).toEqual([
    'anna-karenina','arrival','beartown','chernobyl','crime-and-punishment','dark','dead-poets-society','dead-souls',
    'east-of-eden','eugene-onegin','flowers-for-algernon','friends','harry-potter-book',
    'harry-potter-film','hero-of-our-time','inception','interstellar','jane-eyre','little-prince','master-and-margarita',
    'nineteen-eighty-four','pride-and-prejudice','severance','shawshank-redemption','sherlock','shutter-island','stalker',
    'the-prestige','true-detective','truman-show','war-and-peace',
  ])
  expect(entries.filter(e=>e.worldReadiness==='partial')).toHaveLength(0)
  const partial = { ...ready[0]!, worldReadiness: 'partial' as const }
  expect(catalogReadinessLabel(partial)).toBe('Мир частично готов')
  expect(filterCatalog([partial], {readyWorld:true})).toHaveLength(0)
  expect(catalogReadinessLabel(entries.find(e=>e.status==='soon')!)).toBe('Планируем')
})
it('round trips readiness and combines it with search, format and other filters',()=>{
  const filters=parseCatalogFilters({ready:'1',q:'гарри',level:'world'},'film')
  expect(filters.readyWorld).toBe(true)
  expect(catalogQuery(filters)).toContain('ready=1')
  expect(filterCatalog(catalogEntries(),{...filters,kind:'film'}).map(e=>e.workId)).toEqual(['harry-potter-film'])
  expect(parseCatalogFilters({ready:'false'}).readyWorld).toBeUndefined()
  expect(filterCatalog(catalogEntries(),{readyWorld:true,kind:'series'}).map(e=>e.workId).sort()).toEqual(['chernobyl','dark','friends','severance','sherlock','true-detective'])
})
it('renders explicit readiness independently from access',()=>{
  for (const entry of filterCatalog(catalogEntries(), {readyWorld:true})) {
    const html=renderToStaticMarkup(<CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={()=>{}} />)
    expect(html).toContain('Мир создан')
    expect(html).not.toContain('Рисованный мир пока не создан')
    expect(html).toContain('Доступ проверяется')
  }
})
