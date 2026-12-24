@meta.label 'Customers'
@db.table 'customers'
@db.http.path '/api/customers'
export interface Customer {
    @meta.id
    @db.default.increment
    @meta.label 'No.'
    @ui.form.hidden
    id: number.int

    @ui.dict.label
    @meta.label 'Name'
    @expect.minLength 2, 'Give at least two letters'
    @db.index.fulltext 'customer_search', 3
    name: string.required

    @meta.label 'Email'
    @normalize.trim
    @normalize.lowercase
    @db.index.unique 'customer_email'
    @db.index.fulltext 'customer_search'
    @ui.form.grid.colSpan 'half'
    email: string.email

    // sales people work for one region, and see the customers and orders of that one: see the roles of the server
    @meta.label 'Region'
    @ui.literalLabel 'north', 'North'
    @ui.literalLabel 'south', 'South'
    @db.index.plain 'customer_region'
    @ui.form.grid.colSpan 'half'
    region: 'north' | 'south'

    @meta.label 'Address'
    address: {
        @meta.label 'Street'
        street: string.required
        @meta.label 'City'
        @ui.form.grid.colSpan 'half'
        city: string.required
        @meta.label 'Country'
        @ui.form.grid.colSpan 'half'
        country: string.required
    }

    @meta.label 'Customer since'
    @db.default.now
    @ui.form.hidden
    since: number.timestamp.created
}
