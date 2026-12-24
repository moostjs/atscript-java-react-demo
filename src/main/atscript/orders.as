import { Category, Product } from './catalog'
import { Customer } from './customers'

// (an order can be stored together with its lines, in one write)
@meta.label 'Orders'
@db.table 'orders'
@db.depth.limit 1
export interface Order {
    @meta.id
    @db.default.increment
    @meta.label 'No.'
    id: number.int

    @meta.label 'Customer'
    @db.rel.FK
    @db.index.plain 'order_customer'
    customerId: Customer.id

    @db.rel.to
    customer?: Customer

    @meta.label 'Status'
    @db.default 'open'
    @db.index.plain 'order_status'
    status: 'open' | 'shipped' | 'cancelled'

    @meta.label 'Total'
    @db.amount.currency 'EUR'
    @db.column.precision 10, 2
    total: decimal

    @meta.label 'Entered by'
    enteredBy: string

    @meta.label 'Approved by'
    approvedBy?: string

    @meta.label 'Date'
    @db.default.now
    @db.index.plain 'order_date'
    createdAt: number.timestamp

    @db.rel.from
    lines?: OrderLine[]
}

@db.table 'order_lines'
export interface OrderLine {
    @meta.id
    @db.default.increment
    id: number.int

    @db.rel.FK
    @db.rel.onDelete 'cascade'
    @db.index.plain 'line_order'
    orderId: Order.id

    @db.rel.to
    order?: Order

    @db.rel.FK
    @db.index.plain 'line_product'
    productId: Product.id

    @db.rel.to
    product?: Product

    @expect.min 1
    quantity: number.int

    // the price on that day: the one of the product may change
    @db.column.precision 10, 2
    price: decimal

    @db.column.precision 10, 2
    amount: decimal
}

// The table of orders as people read it: with the name and region of the customer.
@meta.label 'Orders'
@db.view 'order_rows'
@db.view.for Order
@db.view.joins Customer, `Customer.id = Order.customerId`
@db.http.path '/api/orders'
export interface OrderRow {
    @meta.id
    @meta.label 'No.'
    id: Order.id

    @meta.label 'Date'
    @ui.table.width '190px'
    createdAt: Order.createdAt

    @meta.label 'Customer'
    customerName: Customer.name

    @meta.label 'Region'
    @ui.table.width '110px'
    @ui.literalLabel 'north', 'North'
    @ui.literalLabel 'south', 'South'
    region: Customer.region

    @meta.label 'Status'
    @ui.table.width '120px'
    @ui.table.component 'status'
    @ui.literalLabel 'open', 'Open'
    @ui.literalLabel 'shipped', 'Shipped'
    @ui.literalLabel 'cancelled', 'Cancelled'
    status: Order.status

    @meta.label 'Total'
    @ui.table.width '120px'
    @db.amount.currency 'EUR'
    total: Order.total

    @meta.label 'Entered by'
    @ui.table.width '130px'
    enteredBy: Order.enteredBy

    @meta.label 'Approved by'
    @ui.table.width '140px'
    approvedBy?: Order.approvedBy
}

// The lines of the orders with all names: for the page of an order, and for the totals of the dashboard.
@meta.label 'Order lines'
@db.view 'order_line_rows'
@db.view.for OrderLine
@db.view.joins Order, `Order.id = OrderLine.orderId`
@db.view.joins Customer, `Customer.id = Order.customerId`
@db.view.joins Product, `Product.id = OrderLine.productId`
@db.view.joins Category, `Category.id = Product.categoryId`
@db.http.path '/api/order-lines'
export interface OrderLineRow {
    @meta.id
    @ui.table.exclude
    id: OrderLine.id

    @meta.label 'Order'
    orderId: OrderLine.orderId

    @meta.label 'Product'
    product: Product.name

    // @db.column.dimension and .measure: totals can be asked for, as "amount by category"
    @meta.label 'Category'
    @db.column.dimension
    category: Category.name

    @meta.label 'Region'
    @db.column.dimension
    region: Customer.region

    @meta.label 'Status'
    @db.column.dimension
    status: Order.status

    @meta.label 'Quantity'
    @db.column.measure
    quantity: OrderLine.quantity

    @meta.label 'Price'
    @db.amount.currency 'EUR'
    price: OrderLine.price

    @meta.label 'Amount'
    @db.amount.currency 'EUR'
    @db.column.measure
    amount: OrderLine.amount
}
