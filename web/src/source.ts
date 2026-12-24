// The files behind each page, for whoever wants to read on.
export const repository = 'https://github.com/moostjs/atscript-java-react-demo'
export const apiDescription = '/swagger-ui/index.html'

const java = 'src/main/java/com/example/teahouse'
const models = 'src/main/atscript'
const catalog = `${models}/catalog.as`
const orders = `${models}/orders.as`
const roles = `${java}/accounts/Roles.java`

export const files = {
  dashboard: [`${java}/orders/OrderLineController.java`, orders, roles],
  products: [`${java}/catalog/ProductController.java`, catalog, roles],
  product: [`${java}/catalog/ProductController.java`, catalog],
  categories: [`${java}/catalog/CategoryController.java`, catalog],
  customers: [`${java}/orders/CustomerController.java`, `${models}/customers.as`, roles],
  customer: [`${java}/orders/CustomerController.java`, `${models}/customers.as`],
  orders: [`${java}/orders/OrderController.java`, `${java}/orders/Orders.java`, orders],
  order: [`${java}/orders/OrderController.java`, `${java}/orders/OrderLineController.java`, orders],
  newOrder: [`${java}/orders/NewOrder.java`, `${models}/new-order.as`],
  team: [`${java}/accounts/MemberController.java`, `${java}/accounts/SignIn.java`, roles, `${models}/accounts.as`],
  outbox: [`${java}/web/Outbox.java`],
}

export type PageName = keyof typeof files
