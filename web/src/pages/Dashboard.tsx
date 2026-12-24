import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { clientOf, useMe } from '../api'
import { MadeOf } from '../components/MadeOf'

const euro = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const plain = new Intl.NumberFormat()

async function loadSales() {
  const lines = clientOf('/api/order-lines')
  // a warehouse worker has no amounts: the server says so, and the page counts packs instead
  const meta = await lines.meta()
  const money = 'amount' in meta.fields

  // the database adds up: one row comes back for each category
  const totals = (await lines.aggregate({
    filter: { status: { $ne: 'cancelled' } },
    controls: {
      $groupBy: ['category'],
      $select: ['category', { $fn: 'sum', $field: money ? 'amount' : 'quantity', $as: 'total' }],
      $sort: { total: -1 },
    },
  } as never)) as { category: string; total: string | number }[]
  return { money, bars: totals.map(row => ({ name: row.category, value: Number(row.total) })) }
}

async function loadTiles() {
  const count = (url: string, filter: object) => clientOf(url).count({ filter } as never)
  const [open, shipped, low] = await Promise.all([
    count('/api/orders', { status: 'open' }),
    count('/api/orders', { status: 'shipped' }),
    count('/api/products', { stock: { $lt: 40 } }),
  ])
  return [
    { label: 'Open orders', value: plain.format(open), to: '/orders?status=open' },
    { label: 'Shipped orders', value: plain.format(shipped), to: '/orders?status=shipped' },
    { label: 'Products below 40 packs', value: plain.format(low), to: '/products?stock<40' },
  ]
}

export default function Dashboard() {
  const me = useMe()
  const [sales, setSales] = useState<Awaited<ReturnType<typeof loadSales>>>()
  const [tiles, setTiles] = useState<Awaited<ReturnType<typeof loadTiles>>>([])

  useEffect(() => {
    void loadSales().then(setSales)
    void loadTiles().then(setTiles)
  }, [])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow max-w-[860px]">
        <div>
          <h1 className="page-title">Good day, {me?.name}</h1>
          <MadeOf page="dashboard" />
        </div>
        <div className="grid sm:grid-cols-3 gap-$m">
          {tiles.map(({ label, value, to }) => (
            <Link key={label} to={to} className="card p-$m no-underline text-current">
              <div className="text-callout text-current/70">{label}</div>
              <div className="text-[2em] font-600">{value}</div>
            </Link>
          ))}
        </div>
        {sales && sales.bars.length > 0 && <Sales {...sales} />}
      </div>
    </div>
  )
}

function Sales({ money, bars }: { money: boolean; bars: { name: string; value: number }[] }) {
  const most = Math.max(1, ...bars.map(bar => bar.value))
  const show = (value: number) => (money ? euro.format(value) : `${plain.format(value)} packs`)

  return (
    <section className="card">
      <h2 className="m-0 mb-$m text-[1.1em] font-600">{money ? 'Sales' : 'Packs sold'} by category</h2>
      <table className="w-full border-collapse">
        <tbody>
          {bars.map(({ name, value }) => (
            <tr key={name} className="group" title={`${name}: ${show(value)}`}>
              <th scope="row" className="text-left font-400 pr-$m py-$xs w-[1%] whitespace-nowrap">
                {name}
              </th>
              <td className="py-$xs">
                <span className="flex items-center gap-$s">
                  <span
                    className="h-[18px] rounded-r-[4px] bg-[#2a78d6] dark:bg-[#3987e5] group-hover:brightness-[1.12]"
                    style={{ width: `calc((100% - 6em) * ${value / most})` }}
                  />
                  <span className="whitespace-nowrap">{show(value)}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
