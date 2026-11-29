import type { LanguageMetadata } from '../types';

export const en = {
    translation: {
        editor_sidebar: {
            new_diagram: 'New',
            browse: 'Open',
            share: 'Share',
            tables: 'Tables',
            refs: 'Refs',
            dependencies: 'Dependencies',
            custom_types: 'Custom Types',
            visuals: 'Visuals',
        },
        menu: {
            account: { account: 'Account', manage: 'Manage account' },
            actions: {
                actions: 'Actions',
                new: 'New...',
                browse: 'All Databases...',
                save: 'Save',
                import: 'Import',
                export_sql: 'Export SQL',
                export_as: 'Export as',
                delete_diagram: 'Delete',
            },
            edit: {
                edit: 'Edit',
                undo: 'Undo',
                redo: 'Redo',
                clear: 'Clear',
            },
            view: {
                view: 'View',
                show_sidebar: 'Show Sidebar',
                hide_sidebar: 'Hide Sidebar',
                hide_cardinality: 'Hide Cardinality',
                show_cardinality: 'Show Cardinality',
                hide_field_attributes: 'Hide Field Attributes',
                show_field_attributes: 'Show Field Attributes',
                zoom_on_scroll: 'Zoom on Scroll',
                show_views: 'Database Views',
                theme: 'Theme',
                show_dependencies: 'Show Dependencies',
                hide_dependencies: 'Hide Dependencies',
                show_minimap: 'Show Mini Map',
                hide_minimap: 'Hide Mini Map',
            },
            backup: {
                backup: 'Backup',
                export_diagram: 'Export Diagram',
                restore_diagram: 'Restore Diagram',
            },
            help: {
                help: 'Help',
                docs_website: 'Docs',
                join_discord: 'Join us on Discord',
            },
        },
        account: {
            title: 'Account',
            back: 'Back',
            password: 'Change password',
            current_password: 'Current password',
            new_password: 'New password',
            confirm_password: 'Confirm new password',
            change_password: 'Change password',
            passkey: 'Passkey',
            register_passkey: 'Register passkey on this device',
            logout: 'Log out',
            password_mismatch: 'New passwords do not match.',
            password_updated: 'Password updated.',
            password_failed: 'Password change failed.',
            passkey_registered: 'Passkey registered.',
            passkey_failed: 'Passkey registration failed.',
            passkey_alias: 'Passkey label',
            passkey_registered_at: 'Registered',
            passkey_last_used_at: 'Last used',
            passkey_never_used: 'Never',
            save: 'Save',
            delete: 'Delete',
            alias_saved: 'Passkey label saved.',
            alias_failed: 'Passkey label could not be saved.',
            passkey_deleted: 'Passkey deleted.',
            delete_confirm: 'Delete this passkey?',
        },
        mcp_token: {
            title: 'MCP connection tokens',
            description:
                'Tokens that let MCP clients such as Claude Code access your diagrams.',
            new: 'New token',
            create_title: 'New MCP connection token',
            create_description:
                'Give the token a name you will recognize, and choose when it expires.',
            name: 'Name',
            name_placeholder: 'e.g. Claude Code on my laptop',
            expires_in: 'Expiration',
            unlimited: 'No expiration',
            '30_days': '30 days',
            '90_days': '90 days',
            '365_days': '365 days',
            create: 'Create token',
            created_title: 'Token created',
            created_description:
                'Copy it now and connect your MCP client with the command below.',
            show_once_warning:
                'This token is shown only once. It cannot be viewed again after you close this dialog.',
            token: 'Token',
            command: 'Connection command',
            client: 'MCP client',
            client_claude: 'Claude Code',
            client_codex: 'Codex',
            client_hermes: 'Hermes',
            client_agy: 'agy',
            hint_codex:
                'Codex reads the token from the CHARTDB_MCP_TOKEN environment variable, so also add the export line to your shell profile (for example ~/.zshrc).',
            hint_hermes:
                'The command does not contain the token. When prompted, answer Y to "Does this server require authentication?", paste the token above at "API key / Bearer token" (input is hidden, and the "Bearer " prefix is optional), and answer Y to enable the tools. The token is stored in ~/.hermes/.env.',
            copy: 'Copy',
            copied: '{{what}} copied.',
            copy_failed:
                'Could not copy. Select the text and copy it manually.',
            done: 'Done',
            created_at: 'Created',
            last_used_at: 'Last used',
            never_used: 'Never used',
            expires_at: 'Expires',
            status_active: 'Active',
            status_expired: 'Expired',
            status_revoked: 'Revoked',
            revoke: 'Revoke',
            revoke_named: 'Revoke token {{name}}',
            revoke_title: 'Revoke token',
            revoke_confirm:
                'Revoke "{{name}}"? MCP clients using it will lose access immediately.',
            revoked_done: 'Token "{{name}}" revoked.',
            cancel: 'Cancel',
            loading: 'Loading tokens',
            empty: 'No MCP connection tokens yet.',
            error_limit:
                'You can have up to 10 active tokens. Revoke one and try again.',
            error_unauthorized: 'Your session has expired. Log in again.',
            error_network:
                'Could not reach the server. Check your connection and try again.',
            error_unknown: 'Something went wrong. Try again.',
        },
        share: {
            title: 'Share diagram',
            description: 'Anyone with this link can view the diagram.',
            expires_in: 'Link expiration',
            '1_days': '1 day',
            '7_days': '7 days',
            '15_days': '15 days',
            '30_days': '30 days',
            unlimited: 'No expiration',
            create: 'Create link',
            new_link: 'New share link',
            link: 'Share link',
            show_link: 'Show link',
            link_unavailable:
                'This existing link cannot be displayed. Create a new link to manage its address.',
            copy: 'Copy',
            revoke: 'Revoke',
            revoke_confirm: 'Revoke this share link?',
            expires_at: 'Expires {{date}}',
            empty: 'No active share links.',
            loading: 'Loading share links',
            load_failed: 'Could not load share links.',
            create_failed: 'Could not create a share link.',
            copy_failed: 'Could not copy the share link.',
            revoke_failed: 'Could not revoke the share link.',
        },

        delete_diagram_alert: {
            title: 'Delete Diagram',
            description:
                'This action cannot be undone. This will permanently delete the diagram.',
            cancel: 'Cancel',
            delete: 'Delete',
        },

        clear_diagram_alert: {
            title: 'Clear Diagram',
            description:
                'This action cannot be undone. This will permanently delete all the data in the diagram.',
            cancel: 'Cancel',
            clear: 'Clear',
        },

        reorder_diagram_alert: {
            title: 'Auto Arrange Diagram',
            description:
                'This action will rearrange all tables in the diagram. Do you want to continue?',
            reorder: 'Auto Arrange',
            cancel: 'Cancel',
        },

        copy_to_clipboard_toast: {
            unsupported: {
                title: 'Copy failed',
                description: 'Clipboard not supported.',
            },
            failed: {
                title: 'Copy failed',
                description: 'Something went wrong. Please try again.',
            },
        },

        theme: {
            system: 'System',
            light: 'Light',
            dark: 'Dark',
        },

        zoom: {
            on: 'On',
            off: 'Off',
        },

        last_saved: 'Last saved',
        saved: 'Saved',
        loading_diagram: 'Loading diagram...',
        deselect_all: 'Deselect All',
        select_all: 'Select All',
        clear: 'Clear',
        show_more: 'Show More',
        show_less: 'Show Less',
        copy_to_clipboard: 'Copy to Clipboard',
        copied: 'Copied!',

        side_panel: {
            view_all_options: 'View all Options...',
            tables_section: {
                tables: 'Tables',
                add_table: 'Add Table',
                add_view: 'Add View',
                filter: 'Filter',
                collapse: 'Collapse All',
                clear: 'Clear Filter',
                no_results: 'No tables found matching your filter.',
                show_list: 'Show Table List',
                show_dbml: 'Show DBML Editor',
                all_hidden: 'All tables are hidden',
                show_all: 'Show all',

                table: {
                    fields: 'Fields',
                    nullable: 'Nullable?',
                    primary_key: 'Primary Key',
                    indexes: 'Indexes',
                    check_constraints: 'Check Constraints',
                    comments: 'Comments',
                    no_comments: 'No comments',
                    add_field: 'Add Field',
                    add_index: 'Add Index',
                    add_check: 'Add Check',
                    index_select_fields: 'Select fields',
                    no_types_found: 'No types found',
                    field_name: 'Name',
                    field_type: 'Type',
                    field_actions: {
                        title: 'Field Attributes',
                        unique: 'Unique',
                        auto_increment: 'Auto Increment',
                        character_length: 'Max Length',
                        precision: 'Precision',
                        scale: 'Scale',
                        comments: 'Comments',
                        no_comments: 'No comments',
                        default_value: 'Default Value',
                        no_default: 'No default',
                        delete_field: 'Delete Field',
                    },
                    index_actions: {
                        title: 'Index Attributes',
                        name: 'Name',
                        unique: 'Unique',
                        index_type: 'Index Type',
                        delete_index: 'Delete Index',
                    },
                    check_constraint_actions: {
                        title: 'Check Constraint',
                        expression: 'Expression',
                        delete: 'Delete Check Constraint',
                    },
                    table_actions: {
                        title: 'Table Actions',
                        change_schema: 'Change Schema',
                        add_field: 'Add Field',
                        add_index: 'Add Index',
                        duplicate_table: 'Duplicate Table',
                        delete_table: 'Delete Table',
                    },
                },
                empty_state: {
                    title: 'No tables',
                    description: 'Create a table to get started',
                },
            },
            refs_section: {
                refs: 'Refs',
                filter: 'Filter',
                collapse: 'Collapse All',
                add_relationship: 'Add Relationship',
                relationships: 'Relationships',
                dependencies: 'Dependencies',
                relationship: {
                    relationship: 'Relationship',
                    primary: 'Primary Table',
                    foreign: 'Related Table',
                    cardinality: 'Cardinality',
                    delete_relationship: 'Delete',
                    switch_tables: 'Switch Tables',
                    relationship_actions: {
                        title: 'Actions',
                        delete_relationship: 'Delete',
                    },
                },
                dependency: {
                    dependency: 'Dependency',
                    table: 'Table',
                    dependent_table: 'Dependent View',
                    delete_dependency: 'Delete',
                    dependency_actions: {
                        title: 'Actions',
                        delete_dependency: 'Delete',
                    },
                },
                empty_state: {
                    title: 'No relationships',
                    description: 'Create a relationship to get started',
                },
            },

            areas_section: {
                areas: 'Areas',
                add_area: 'Add Area',
                filter: 'Filter',
                clear: 'Clear Filter',
                no_results: 'No areas found matching your filter.',

                area: {
                    area_actions: {
                        title: 'Area Actions',
                        edit_name: 'Edit Name',
                        delete_area: 'Delete Area',
                    },
                },
                empty_state: {
                    title: 'No areas',
                    description: 'Create an area to get started',
                },
            },

            visuals_section: {
                visuals: 'Visuals',
                tabs: {
                    areas: 'Areas',
                    notes: 'Notes',
                },
            },

            notes_section: {
                filter: 'Filter',
                add_note: 'Add Note',
                no_results: 'No notes found',
                clear: 'Clear Filter',
                empty_state: {
                    title: 'No Notes',
                    description:
                        'Create a note to add text annotations on the canvas',
                },
                note: {
                    empty_note: 'Empty note',
                    note_actions: {
                        title: 'Note Actions',
                        edit_content: 'Edit Content',
                        delete_note: 'Delete Note',
                    },
                },
            },

            custom_types_section: {
                custom_types: 'Custom Types',
                filter: 'Filter',
                clear: 'Clear Filter',
                no_results: 'No custom types found matching your filter.',
                new_type: 'New Type',
                empty_state: {
                    title: 'No custom types',
                    description:
                        'Custom types will appear here when they are available in your database',
                },
                custom_type: {
                    kind: 'Kind',
                    enum_values: 'Enum Values',
                    composite_fields: 'Fields',
                    no_fields: 'No fields defined',
                    no_values: 'No enum values defined',
                    field_name_placeholder: 'Field name',
                    field_type_placeholder: 'Select type',
                    add_field: 'Add Field',
                    no_fields_tooltip: 'No fields defined for this custom type',
                    custom_type_actions: {
                        title: 'Actions',
                        highlight_fields: 'Highlight Fields',
                        clear_field_highlight: 'Clear Highlight',
                        delete_custom_type: 'Delete',
                    },
                    delete_custom_type: 'Delete Type',
                },
            },
        },

        toolbar: {
            zoom_in: 'Zoom In',
            zoom_out: 'Zoom Out',
            save: 'Save',
            show_all: 'Show All',
            undo: 'Undo',
            redo: 'Redo',
            reorder_diagram: 'Auto Arrange Diagram',
            highlight_overlapping_tables: 'Highlight Overlapping Tables',
            clear_custom_type_highlight: 'Clear highlight for "{{typeName}}"',
            custom_type_highlight_tooltip:
                'Highlighting "{{typeName}}" - Click to clear',
            filter: 'Filter Tables',
        },

        new_diagram_dialog: {
            database_selection: {
                title: 'What is your Database?',
                description:
                    'Each database has its own unique features and capabilities.',
                check_examples_long: 'Check Examples',
                check_examples_short: 'Examples',
            },

            import_database: {
                title: 'Import your Database',
                database_edition: 'Database Edition:',
                step_1: 'Run this script in your database:',
                step_2: 'Paste the script result into this modal →',
                script_results_placeholder: 'Script results here...',
                ssms_instructions: {
                    button_text: 'SSMS Instructions',
                    title: 'Instructions',
                    step_1: 'Go to Tools > Options > Query Results > SQL Server.',
                    step_2: 'If you\'re using "Results to Grid," change the Maximum Characters Retrieved for Non-XML data (set to 9999999).',
                },
                instructions_link: 'Need help? Watch how',
                check_script_result: 'Check Script Result',
            },

            cancel: 'Cancel',
            import_from_file: 'Import from File',
            back: 'Back',
            empty_diagram: 'Empty database',
            continue: 'Continue',
            import: 'Import',
        },

        open_diagram_dialog: {
            title: 'Open Database',
            description: 'Select a diagram to open from the list below.',
            table_columns: {
                name: 'Name',
                created_at: 'Created at',
                last_modified: 'Last modified',
                tables_count: 'Tables',
            },
            cancel: 'Cancel',
            open: 'Open',
            new_database: 'New Database',

            diagram_actions: {
                open: 'Open',
                duplicate: 'Duplicate',
                delete: 'Delete',
            },
        },

        export_sql_dialog: {
            title: 'Export SQL',
            description:
                'Export your diagram schema to {{databaseType}} script',
            close: 'Close',
            loading: {
                text: 'AI is generating SQL for {{databaseType}}...',
                description: 'This should take up to 30 seconds.',
            },
            error: {
                message:
                    'Error generating SQL script. Please try again later or <0>contact us</0>.',
                description:
                    'Feel free to use your OPENAI_TOKEN, see the manual <0>here</0>.',
            },
        },

        create_relationship_dialog: {
            title: 'Create Relationship',
            primary_table: 'Primary Table',
            primary_field: 'Primary Field',
            referenced_table: 'Referenced Table',
            referenced_field: 'Referenced Field',
            primary_table_placeholder: 'Select table',
            primary_field_placeholder: 'Select field',
            referenced_table_placeholder: 'Select table',
            referenced_field_placeholder: 'Select field',
            no_tables_found: 'No tables found',
            no_fields_found: 'No fields found',
            create: 'Create',
            cancel: 'Cancel',
        },

        import_database_dialog: {
            title: 'Import to Current Diagram',
            override_alert: {
                title: 'Import Database',
                content: {
                    alert: 'Importing this diagram will affect existing tables and relationships.',
                    new_tables:
                        '<bold>{{newTablesNumber}}</bold> new tables will be added.',
                    new_relationships:
                        '<bold>{{newRelationshipsNumber}}</bold> new relationships will be created.',
                    tables_override:
                        '<bold>{{tablesOverrideNumber}}</bold> tables will be overwritten.',
                    proceed: 'Do you want to proceed?',
                },
                import: 'Import',
                cancel: 'Cancel',
            },
        },

        export_image_dialog: {
            title: 'Export Image',
            description: 'Choose the scale factor for export:',
            scale_1x: '1x (Low Quality)',
            scale_2x: '2x (Normal Quality)',
            scale_4x: '4x (Best Quality)',
            cancel: 'Cancel',
            export: 'Export',
            advanced_options: 'Advanced Options',
            pattern: 'Include background pattern',
            pattern_description: 'Add subtle grid pattern to background.',
            transparent: 'Transparent background',
            transparent_description: 'Remove background color from image.',
        },

        new_table_schema_dialog: {
            title: 'Select Schema',
            description:
                'Multiple schemas are currently displayed. Select one for the new table.',
            cancel: 'Cancel',
            confirm: 'Confirm',
        },

        update_table_schema_dialog: {
            title: 'Change Schema',
            description: 'Update table "{{tableName}}" schema',
            cancel: 'Cancel',
            confirm: 'Change',
        },

        create_table_schema_dialog: {
            title: 'Create New Schema',
            description:
                'No schemas exist yet. Create your first schema to organize your tables.',
            create: 'Create',
            cancel: 'Cancel',
        },

        star_us_dialog: {
            title: 'Help us improve!',
            description:
                "Would you like to star us on GitHub? It's just a click away!",
            close: 'Not now',
            confirm: 'Of course!',
        },
        export_diagram_dialog: {
            title: 'Export Diagram',
            description: 'Choose the format for export:',
            format_json: 'JSON',
            cancel: 'Cancel',
            export: 'Export',
            error: {
                title: 'Error exporting diagram',
                description:
                    'Something went wrong. Need help? support@chartdb.io',
            },
        },

        import_diagram_dialog: {
            title: 'Import Diagram',
            description: 'Import a diagram from a JSON file.',
            cancel: 'Cancel',
            import: 'Import',
            error: {
                title: 'Error importing diagram',
                description:
                    'The diagram JSON is invalid. Please check the JSON and try again. Need help? support@chartdb.io',
            },
        },

        import_dbml_dialog: {
            example_title: 'Import Example DBML',
            title: 'Import DBML',
            description: 'Import a database schema from DBML format.',
            import: 'Import',
            cancel: 'Cancel',
            skip_and_empty: 'Skip & Empty',
            show_example: 'Show Example',
            error: {
                title: 'Error importing DBML',
                description: 'Failed to parse DBML. Please check the syntax.',
            },
        },
        relationship_type: {
            one_to_one: 'One to One',
            one_to_many: 'One to Many',
            many_to_one: 'Many to One',
            many_to_many: 'Many to Many',
        },

        canvas_context_menu: {
            new_table: 'New Table',
            new_view: 'New View',
            new_relationship: 'New Relationship',
            new_area: 'New Area',
            new_note: 'New Note',
        },

        table_node_context_menu: {
            edit_table: 'Edit Table',
            duplicate_table: 'Duplicate Table',
            delete_table: 'Delete Table',
            add_relationship: 'Add Relationship',
            move_to_area: 'Move to Area',
            no_area: 'No Area',
        },

        canvas: {
            all_tables_hidden: 'All tables are hidden',
            show_all_tables: 'Show all',
        },

        canvas_filter: {
            title: 'Filter Tables',
            search_placeholder: 'Search tables...',
            group_by_schema: 'Group by Schema',
            group_by_area: 'Group by Area',
            no_tables_found: 'No tables found',
            empty_diagram_description: 'Create a table to get started',
            no_tables_description: 'Try adjusting your search or filter',
            clear_filter: 'Clear filter',
        },

        snap_to_grid_tooltip: 'Snap to Grid (Hold {{key}})',

        tool_tips: {
            double_click_to_edit: 'Double-click to edit',
        },

        language_select: {
            change_language: 'Language',
        },

        on: 'On',
        off: 'Off',
    },
};

export const enMetadata: LanguageMetadata = {
    name: 'English',
    nativeName: 'English',
    code: 'en',
};
