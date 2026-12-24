// Users, their sessions, and the forms they are in the middle of. Most fields come with the packages.
import { AoothAuthCredential, AoothCredentialMetadataBase } from '@aooth/auth/atscript-db/model.as'
import { AoothUserCredentials } from '@aooth/user/atscript-db/model.as'
import { AsPresetEntry } from '@atscript/java/presets'
import { AsWfStateRecord } from '@atscript/java/workflow-states'

@meta.label 'Users'
@db.table 'users'
export interface AppUser extends AoothUserCredentials {
    @db.index.unique 'user_email'
    @aooth.user.email
    email?: string

    // Roles.java says what each one may do
    @arbac.role
    roles?: ('admin' | 'sales' | 'warehouse')[]

    // for sales people: the customers they look after
    region?: 'north' | 'south'
}

@db.table 'sessions'
export interface AppSession extends AoothAuthCredential {
    @aooth.auth.metadata
    @db.json
    metadata?: AoothCredentialMetadataBase
}

@db.table 'workflow_states'
export interface WorkflowState extends AsWfStateRecord {
    @meta.id
    @db.default.uuid
    id: string
}

// Columns, filters and sorting that users save for a table.
@db.table 'table_presets'
export interface TablePreset extends AsPresetEntry {}

// Who works here: only these fields of a user are ever sent to a browser.
@meta.label 'Team'
@db.view 'members'
@db.view.for AppUser
@db.http.path '/api/members'
export interface Member {
    @meta.id
    @ui.table.exclude
    id: AppUser.id

    @meta.label 'Name'
    username: AppUser.username

    @meta.label 'Email'
    email?: AppUser.email

    @meta.label 'Roles'
    roles?: AppUser.roles

    @meta.label 'Region'
    region?: AppUser.region
}
