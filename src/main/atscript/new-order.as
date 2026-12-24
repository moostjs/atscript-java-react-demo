// The forms of the workflow "New order": the server asks for them one after the other.
import { Product } from './catalog'
import { Customer } from './customers'

@meta.label 'Who is it for?'
@wf.context.pass 'step'
@ui.form.submit.text 'Next'
export interface CustomerForm {
    // a list to choose from comes with the reference
    @meta.label 'Customer'
    @db.rel.FK
    customerId: Customer.id
}

@meta.label 'What do they want?'
@wf.context.pass 'step'
@wf.context.pass 'customer'
@ui.form.submit.text 'Next'
export interface LinesForm {
    @meta.label 'Products'
    @ui.form.label.singular 'product'
    @expect.minLength 1, 'Add at least one product'
    @expect.maxLength 20
    lines: {
        @meta.label 'Product'
        @db.rel.FK
        @ui.form.grid.colSpan '8'
        productId: Product.id

        @meta.label 'Quantity'
        @expect.min 1, 'At least one'
        @expect.max 1000
        @ui.form.grid.colSpan '4'
        quantity: number.int
    }[]
}

@meta.label 'Is that right?'
@wf.context.pass 'step'
@wf.context.pass 'customer'
@wf.context.pass 'summary'
@wf.context.pass 'total'
@wf.context.pass 'needsApproval'
@ui.form.submit.text 'Place the order'
export interface ConfirmForm {
    @ui.form.fn.value '(value, data, context) => context.summary'
    summary: ui.paragraph

    @meta.label 'The customer has agreed to the price'
    @meta.required 'Ask them first'
    agreed: boolean

    @ui.form.action 'back', 'Change the products'
    back: ui.action
}

@meta.label 'A large order'
@wf.context.pass 'step'
@wf.context.pass 'customer'
@wf.context.pass 'summary'
@wf.context.pass 'enteredBy'
@ui.form.submit.text 'Approve'
export interface ApprovalForm {
    @ui.form.fn.value '(value, data, context) => context.summary'
    summary: ui.paragraph

    @ui.form.action 'refuse', 'Refuse'
    refuse: ui.action
}
