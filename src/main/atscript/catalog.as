// What the Teahouse sells.

@meta.label 'Categories'
@db.table 'categories'
@db.http.path '/api/categories'
export interface Category {
    @meta.id
    @db.default.increment
    @meta.label 'No.'
    @ui.form.hidden
    id: number.int

    // shown wherever a product names its category
    @ui.dict.label
    @meta.label 'Name'
    @expect.minLength 2, 'Give at least two letters'
    @db.index.unique 'category_name'
    name: string.required
}

@meta.label 'Products'
@db.table 'products'
@db.http.path '/api/products'
export interface Product {
    @meta.id
    @db.default.increment
    @meta.label 'No.'
    @ui.form.hidden
    id: number.int

    @ui.dict.label
    @meta.label 'Name'
    @expect.minLength 2, 'Give at least two letters'
    @db.index.fulltext 'product_search', 3
    @ui.form.grid.colSpan 'half'
    name: string.required

    @meta.label 'Code'
    @ui.table.width '110px'
    @expect.pattern '^[A-Z]{2}-[0-9]{3}$', '', 'Write it like GR-001'
    @db.index.unique 'product_code'
    @db.index.fulltext 'product_search'
    @ui.form.grid.colSpan 'half'
    code: string.required

    @meta.label 'Category'
    @ui.table.width '130px'
    @db.rel.FK
    @db.index.plain 'product_category'
    @ui.form.grid.colSpan 'half'
    categoryId: Category.id

    @db.rel.to
    category?: Category

    @meta.label 'Origin'
    @ui.table.width '130px'
    @db.index.fulltext 'product_search'
    @ui.form.grid.colSpan 'half'
    origin?: string

    @meta.label 'Description'
    @ui.type 'textarea'
    @ui.table.exclude
    @expect.maxLength 500
    description?: string

    @meta.label 'Price'
    @meta.description 'For 100 grams'
    @db.amount.currency 'EUR'
    @db.column.precision 10, 2
    @ui.form.grid.colSpan 'half'
    price: decimal

    // only admins see it: the roles of the server say so
    @meta.label 'We pay'
    @db.amount.currency 'EUR'
    @db.column.precision 10, 2
    @ui.form.grid.colSpan 'half'
    cost: decimal

    // changed by the action "Restock" and by orders, not in the form
    @meta.label 'In stock'
    @db.default '0'
    @expect.min 0, 'There is not that much in stock'
    @ui.form.hidden
    stock: number.int

    @meta.label 'For sale'
    @db.default 'true'
    active: boolean

    @meta.label 'Changed'
    @ui.form.hidden
    updatedAt?: number.timestamp.updated

    // two people who change the same product: the second one is told
    @db.column.version
    version: number.int
}

@meta.label 'Restock'
@ui.form.submit.text 'Add'
export interface RestockForm {
    @meta.label 'How many?'
    @expect.min 1, 'At least one'
    @expect.max 1000, 'We have no room for that many'
    quantity: number.int
}
