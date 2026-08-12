import { ArrowLeftIcon, CheckIcon } from '@/components/icons'
import { PageTransition } from '@/components/page-transition'
import { ProductCard } from '@/components/product-card'
import { ProductGallery } from '@/components/product-gallery'
import { ProductImage } from '@/components/product-image'
import { ProductPurchase } from '@/components/product-purchase'
import { normalizeProducts } from '@/lib/catalog'
import { formatUSD } from '@/lib/money'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Props = {
	params: Promise<{ id: string }>
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ id: string }>
}): Promise<Metadata> {
	const { id } = await params
	const supabase = await createClient()
	const { data } = await supabase
		.from('products')
		.select('name, description')
		.eq('id', id)
		.eq('active', true)
		.maybeSingle()
	if (!data) return { title: 'Product' }
	return {
		title: data.name,
		description: data.description || undefined,
	}
}

const CATALOG_SELECT =
	'id, name, description, price_cents, image_url, category_id, producer_id, stock, created_at, producer:producers(name), category:categories(name), product_images(url, position)'

export default async function ProductPage({ params }: Props) {
	const { id } = await params
	const supabase = await createClient()

	const { data: product, error } = await supabase
		.from('products')
		.select('*, producer:producers(name), category:categories(name)')
		.eq('id', id)
		.eq('active', true)
		.maybeSingle()

	if (error) throw new Error('Failed to load product')
	if (!product) notFound()

	const [{ data: imageRows }, { data: relatedRows, error: relatedError }] =
		await Promise.all([
			supabase
				.from('product_images')
				.select('url')
				.eq('product_id', id)
				.order('position', { ascending: true }),
			(async () => {
				let query = supabase
					.from('products')
					.select(CATALOG_SELECT)
					.eq('active', true)
					.neq('id', id)
					.order('created_at', { ascending: false })
					.limit(4)
				if (product.category_id) {
					query = query.eq('category_id', product.category_id)
				} else if (product.producer_id) {
					query = query.eq('producer_id', product.producer_id)
				}
				return query
			})(),
		])

	const imageUrls =
		(imageRows ?? []).length > 0
			? (imageRows ?? []).map(r => r.url)
			: product.image_url
				? [product.image_url]
				: []

	const outOfStock = product.stock <= 0
	const related = relatedError ? [] : normalizeProducts(relatedRows ?? [])

	return (
		<PageTransition>
			<div className='mx-auto max-w-6xl px-4 py-10'>
				<Link
					href='/'
					transitionTypes={['nav-back']}
					className='group inline-flex items-center gap-2 rounded-md border border-edge bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition duration-200 hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70'
				>
					<ArrowLeftIcon className='h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5' />
					Catalog
				</Link>

				<div className='mt-6 grid grid-cols-1 gap-10 md:grid-cols-2'>
					<div className='overflow-hidden rounded-md border-edge'>
						{imageUrls.length > 1 ? (
							<ProductGallery
								id={product.id}
								name={product.name}
								imageUrls={imageUrls}
								categoryId={product.category_id}
								producerName={product.producer?.name}
							/>
						) : (
							<ProductImage
								id={product.id}
								name={product.name}
								imageUrl={imageUrls[0] ?? null}
								categoryId={product.category_id}
								producerName={product.producer?.name}
							/>
						)}
					</div>

					<div className='flex flex-col gap-5'>
						<div className='flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em]'>
							<span className='rounded-sm border border-edge px-2 py-0.5 text-primary'>
								{product.producer?.name ?? 'No brand'}
							</span>
							<span className='rounded-sm border border-edge px-2 py-0.5 text-muted'>
								{product.category?.name ?? 'General'}
							</span>
							<span
								className={`ml-auto flex items-center gap-1.5 rounded-sm border border-edge px-2 py-0.5 ${
									outOfStock ? 'text-red-400' : 'text-accent'
								}`}
							>
								<span
									className={`h-1.5 w-1.5 rounded-full ${outOfStock ? 'bg-red-400' : 'animate-pulse bg-accent'}`}
								/>
								{outOfStock ? 'OFFLINE' : 'LIVE'}
							</span>
						</div>

						<h1 className='font-display text-3xl font-bold tracking-tight'>
							{product.name}
						</h1>

						<div className='flex items-center gap-4'>
							<span className='font-display text-3xl font-semibold text-primary'>
								{formatUSD(product.price_cents)}
							</span>
							<span
								className={`text-sm ${outOfStock ? 'text-red-400' : 'text-muted'}`}
							>
								{outOfStock
									? 'Out of stock'
									: `${product.stock} units in stock`}
							</span>
						</div>

						{outOfStock ? (
							<p className='rounded-md border border-edge bg-surface p-4 text-sm text-muted'>
								This unit is out of stock. Check back soon.
							</p>
						) : (
							<ProductPurchase
								key={product.id}
								item={{
									productId: product.id,
									name: product.name,
									priceCents: product.price_cents,
									imageUrl: product.image_url,
								}}
								stock={product.stock}
							/>
						)}

						<div className='overflow-hidden rounded-md border border-edge bg-surface'>
							<p className='border-b border-edge px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted'>
								Description
							</p>
							<p className='whitespace-pre-line px-4 py-3 text-sm leading-relaxed text-zinc-400'>
								{product.description || 'No description yet.'}
							</p>
						</div>

						<div className='flex flex-wrap items-center gap-2 text-xs text-muted'>
							<span className='inline-flex items-center gap-1.5 rounded-sm border border-edge px-2 py-1'>
								<CheckIcon className='h-3.5 w-3.5 text-accent' />
								Pay in store
							</span>
							<span className='inline-flex items-center gap-1.5 rounded-sm border border-edge px-2 py-1'>
								<CheckIcon className='h-3.5 w-3.5 text-accent' />
								Loyalty discounts at checkout
							</span>
						</div>
					</div>
				</div>

				{related.length > 0 && (
					<div className='mt-14'>
						<div className='mb-4 flex items-center gap-3'>
							<h2 className='font-mono text-[11px] uppercase tracking-[0.25em] text-primary'>
								Related channels
							</h2>
							<span className='h-px flex-1 bg-edge' />
							<span className='font-mono text-[11px] tracking-wider text-muted'>
								{String(related.length).padStart(2, '0')}
							</span>
						</div>
						<div className='grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4'>
							{related.map(item => (
								<ProductCard key={item.id} product={item} />
							))}
						</div>
					</div>
				)}
			</div>
		</PageTransition>
	)
}
