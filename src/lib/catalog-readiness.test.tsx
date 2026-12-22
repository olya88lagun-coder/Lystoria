import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { catalogEntries, catalogReadinessLabel } from './catalog'
import { filterCatalog, parseCatalogFilters, catalogQuery } from './catalog-search'
import { CatalogCard } from '@/components/catalog-card'

it('separates completed pages, partial worlds and introductions',()=>{
  const entries=catalogEntries()
  const ready=filterCatalog(entries,{readyWorld:true})
  expect(ready.map(e=>e.workId).sort()).toEqual(['anna-karenina','arrival','beartown','chernobyl','crime-and-punishment','east-of-eden','eugene-onegin','flowers-for-algernon','harry-potter-book','harry-potter-film','inception','interstellar','jane-eyre','little-prince','master-and-margarita','nineteen-eighty-four','pride-and-prejudice','severance','shutter-island','stalker','the-prestige'])
  expect(entries.filter(e=>e.worldReadiness==='partial').map(e=>e.workId).sort()).toEqual(['dead-souls','friends','true-detective'])
  expect(catalogReadinessLabel(entries.find(e=>e.workId==='anna-karenina')!)).toBe('Мир создан')
  expect(catalogReadinessLabel(entries.find(e=>e.workId==='eugene-onegin')!)).toBe('Мир создан')
  expect(catalogReadinessLabel(entries.find(e=>e.workId==='chernobyl')!)).toBe('Мир создан')
  expect(catalogReadinessLabel(entries.find(e=>e.workId==='severance')!)).toBe('Мир создан')
  expect(catalogReadinessLabel(entries.find(e=>e.workId==='arrival')!)).toBe('Мир создан')
  expect(catalogReadinessLabel(entries.find(e=>e.status==='soon')!)).toBe('Планируем')
})
it('round trips readiness and combines it with search, format and other filters',()=>{
  const filters=parseCatalogFilters({ready:'1',q:'гарри',level:'world'},'film')
  expect(filters.readyWorld).toBe(true)
  expect(catalogQuery(filters)).toContain('ready=1')
  expect(filterCatalog(catalogEntries(),{...filters,kind:'film'}).map(e=>e.workId)).toEqual(['harry-potter-film'])
  expect(parseCatalogFilters({ready:'false'}).readyWorld).toBeUndefined()
  expect(filterCatalog(catalogEntries(),{readyWorld:true,kind:'series'}).map(e=>e.workId).sort()).toEqual(['chernobyl','severance'])
})
it('renders explicit readiness independently from access',()=>{
  for(const [id,label] of [['anna-karenina','Мир создан'],['beartown','Мир создан'],['pride-and-prejudice','Мир создан'],['inception','Мир создан'],['the-prestige','Мир создан'],['nineteen-eighty-four','Мир создан'],['friends','Мир частично готов'],['chernobyl','Мир создан'],['severance','Мир создан'],['arrival','Мир создан']]) {
    const entry=catalogEntries().find(e=>e.workId===id)!
    const html=renderToStaticMarkup(<CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={()=>{}} />)
    expect(html).toContain(label)
    expect(html).toContain('Доступ проверяется')
  }
})
