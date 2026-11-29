import type { LanguageMetadata, LanguageTranslation } from '../types';

export const ko_KR: LanguageTranslation = {
    translation: {
        editor_sidebar: {
            new_diagram: '새로 만들기',
            browse: '열기',
            share: '공유',
            tables: '테이블',
            refs: 'Refs',
            dependencies: '종속성',
            custom_types: '사용자 지정 타입',
            visuals: '시각화',
        },
        menu: {
            account: { account: '계정', manage: '계정 관리' },
            actions: {
                actions: '작업',
                new: '새로 만들기...',
                browse: '모든 데이터베이스...',
                save: '저장',
                import: '데이터베이스 가져오기',
                export_sql: 'SQL로 저장',
                export_as: '다른 형식으로 저장',
                delete_diagram: '삭제',
            },
            edit: {
                edit: '편집',
                undo: '실행 취소',
                redo: '다시 실행',
                clear: '모두 지우기',
            },
            view: {
                view: '보기',
                show_sidebar: '사이드바 보이기',
                hide_sidebar: '사이드바 숨기기',
                hide_cardinality: '카디널리티 숨기기',
                show_cardinality: '카디널리티 보이기',
                hide_field_attributes: '필드 속성 숨기기',
                show_field_attributes: '필드 속성 보이기',
                zoom_on_scroll: '스크롤 시 확대',
                show_views: '데이터베이스 뷰',
                theme: '테마',
                show_dependencies: '종속성 보이기',
                hide_dependencies: '종속성 숨기기',
                // TODO: Translate
                show_minimap: 'Show Mini Map',
                hide_minimap: 'Hide Mini Map',
            },
            backup: {
                backup: '백업',
                export_diagram: '다이어그램 내보내기',
                restore_diagram: '다이어그램 복구',
            },
            help: {
                help: '도움말',
                docs_website: '선적 서류 비치',
                join_discord: 'Discord 가입',
            },
        },
        account: {
            title: '계정',
            back: '돌아가기',
            password: '비밀번호 변경',
            current_password: '현재 비밀번호',
            new_password: '새 비밀번호',
            confirm_password: '새 비밀번호 확인',
            change_password: '비밀번호 변경',
            passkey: '패스키',
            register_passkey: '이 기기에 패스키 등록',
            logout: '로그아웃',
            password_mismatch: '새 비밀번호가 일치하지 않습니다.',
            password_updated: '비밀번호가 변경되었습니다.',
            password_failed: '비밀번호 변경에 실패했습니다.',
            passkey_registered: '패스키가 등록되었습니다.',
            passkey_failed: '패스키 등록에 실패했습니다.',
            passkey_alias: '패스키 별칭',
            passkey_registered_at: '등록',
            passkey_last_used_at: '마지막 사용',
            passkey_never_used: '없음',
            save: '저장',
            delete: '삭제',
            alias_saved: '패스키 별칭을 저장했습니다.',
            alias_failed: '패스키 별칭을 저장하지 못했습니다.',
            passkey_deleted: '패스키를 삭제했습니다.',
            delete_confirm: '이 패스키를 삭제할까요?',
        },
        mcp_token: {
            title: 'MCP 연결 토큰',
            description:
                'Claude Code 같은 MCP 클라이언트가 내 다이어그램에 접근할 때 쓰는 토큰입니다.',
            new: '새 토큰',
            create_title: '새 MCP 연결 토큰',
            create_description:
                '알아보기 쉬운 이름을 정하고 만료 기간을 선택하세요.',
            name: '이름',
            name_placeholder: '예: 내 노트북의 Claude Code',
            expires_in: '만료 기간',
            unlimited: '만료 없음',
            '30_days': '30일',
            '90_days': '90일',
            '365_days': '365일',
            create: '토큰 발급',
            created_title: '토큰을 발급했습니다',
            created_description:
                '지금 복사한 뒤 아래 명령으로 MCP 클라이언트를 연결하세요.',
            show_once_warning:
                '이 토큰은 지금 한 번만 표시됩니다. 대화상자를 닫으면 다시 볼 수 없습니다.',
            token: '토큰',
            command: '연결 명령',
            client: 'MCP 클라이언트',
            client_claude: 'Claude Code',
            client_codex: 'Codex',
            client_hermes: 'Hermes',
            client_agy: 'agy',
            hint_codex:
                'Codex는 토큰을 CHARTDB_MCP_TOKEN 환경변수에서 읽습니다. Codex를 실행하는 셸에 이 값이 있어야 하므로 export 줄을 셸 프로필(예: ~/.zshrc)에도 추가하세요.',
            hint_hermes:
                '이 명령에는 토큰이 들어 있지 않습니다. 실행하면 나오는 프롬프트에서 "Does this server require authentication?"에 Y를 입력하고, "API key / Bearer token"에는 위의 토큰을 붙여넣으세요(입력은 화면에 표시되지 않으며 "Bearer " 접두사는 있어도 없어도 됩니다). 도구 활성화 질문에도 Y를 입력하세요. 토큰은 ~/.hermes/.env에 저장됩니다.',
            copy: '복사',
            copied: '복사했습니다: {{what}}',
            copy_failed:
                '복사하지 못했습니다. 텍스트를 선택해 직접 복사하세요.',
            done: '완료',
            created_at: '생성',
            last_used_at: '마지막 사용',
            never_used: '사용 안 함',
            expires_at: '만료',
            status_active: '활성',
            status_expired: '만료됨',
            status_revoked: '폐기됨',
            revoke: '폐기',
            revoke_named: '{{name}} 토큰 폐기',
            revoke_title: '토큰 폐기',
            revoke_confirm:
                '"{{name}}" 토큰을 폐기할까요? 이 토큰을 쓰는 MCP 클라이언트는 즉시 접근할 수 없게 됩니다.',
            revoked_done: '"{{name}}" 토큰을 폐기했습니다.',
            cancel: '취소',
            loading: '토큰을 불러오는 중',
            empty: '발급한 MCP 연결 토큰이 없습니다.',
            error_limit:
                '활성 토큰은 최대 10개까지 만들 수 있습니다. 하나를 폐기한 뒤 다시 시도하세요.',
            error_unauthorized: '로그인이 만료되었습니다. 다시 로그인하세요.',
            error_network:
                '서버에 연결하지 못했습니다. 네트워크를 확인하고 다시 시도하세요.',
            error_unknown: '문제가 발생했습니다. 다시 시도하세요.',
        },
        share: {
            title: '다이어그램 공유',
            description:
                '링크를 가진 모든 사용자가 이 다이어그램을 볼 수 있습니다.',
            expires_in: '링크 만료 기간',
            '1_days': '1일',
            '7_days': '7일',
            '15_days': '15일',
            '30_days': '30일',
            unlimited: '무제한',
            create: '링크 생성',
            new_link: '새 공유 링크',
            link: '공유 링크',
            show_link: '링크 주소 보기',
            link_unavailable:
                '기존 링크는 주소를 표시할 수 없습니다. 새 링크를 만들어 주소를 관리하세요.',
            copy: '복사',
            revoke: '해제',
            revoke_confirm: '이 공유 링크를 해제할까요?',
            expires_at: '{{date}}에 만료',
            empty: '활성화된 공유 링크가 없습니다.',
            loading: '공유 링크를 불러오는 중',
            load_failed: '공유 링크를 불러오지 못했습니다.',
            create_failed: '공유 링크를 만들지 못했습니다.',
            copy_failed: '공유 링크를 복사하지 못했습니다.',
            revoke_failed: '공유 링크를 해제하지 못했습니다.',
        },

        delete_diagram_alert: {
            title: '다이어그램 삭제',
            description:
                '이 작업은 되돌릴 수 없으며 다이어그램이 영구적으로 삭제됩니다.',
            cancel: '취소',
            delete: '삭제',
        },

        clear_diagram_alert: {
            title: '다이어그램 지우기',
            description:
                '이 작업은 되돌릴 수 없으며 다이어그램의 모든 데이터가 지워집니다.',
            cancel: '취소',
            clear: '지우기',
        },

        reorder_diagram_alert: {
            title: '다이어그램 자동 정렬',
            description:
                '이 작업은 모든 다이어그램이 재정렬됩니다. 계속하시겠습니까?',
            reorder: '자동 정렬',
            cancel: '취소',
        },

        copy_to_clipboard_toast: {
            unsupported: {
                title: '복사 실패',
                description: '클립보드가 지원되지 않습니다"',
            },
            failed: {
                title: '복사 실패',
                description: '문제가 발생했습니다. 다시 시도해주세요.',
            },
        },

        theme: {
            system: '시스템 설정에 따름',
            light: '밝게',
            dark: '어둡게',
        },

        zoom: {
            on: '활성화',
            off: '비활성화',
        },

        last_saved: '최근 저장일시: ',
        saved: '저장됨',
        loading_diagram: '다이어그램 로딩중...',
        deselect_all: '모두 선택 해제',
        select_all: '모두 선택',
        clear: '지우기',
        show_more: '더 보기',
        show_less: '간략히',
        copy_to_clipboard: '클립보드에 복사',
        copied: '복사됨!',

        side_panel: {
            view_all_options: '전체 옵션 보기...',
            tables_section: {
                tables: '테이블',
                add_table: '테이블 추가',
                add_view: '뷰 추가',
                filter: '필터',
                collapse: '모두 접기',
                // TODO: Translate
                clear: 'Clear Filter',
                no_results: 'No tables found matching your filter.',
                // TODO: Translate
                show_list: 'Show Table List',
                show_dbml: 'Show DBML Editor',
                all_hidden: '모든 테이블이 숨겨져 있습니다',
                show_all: '모두 표시',

                table: {
                    fields: '필드',
                    nullable: 'null 여부',
                    primary_key: '기본키',
                    indexes: '인덱스',
                    check_constraints: '체크 제약조건',
                    comments: '주석',
                    no_comments: '주석 없음',
                    add_field: '필드 추가',
                    add_index: '인덱스 추가',
                    add_check: '체크 추가',
                    index_select_fields: '필드 선택',
                    no_types_found: '타입을 찾을 수 없습니다.',
                    field_name: '이름',
                    field_type: '타입',
                    field_actions: {
                        title: '필드 속성',
                        unique: '유니크 여부',
                        auto_increment: '자동 증가',
                        comments: '주석',
                        no_comments: '주석 없음',
                        delete_field: '필드 삭제',
                        // TODO: Translate
                        default_value: 'Default Value',
                        no_default: 'No default',
                        // TODO: Translate
                        character_length: 'Max Length',
                        precision: '정밀도',
                        scale: '소수점 자릿수',
                    },
                    index_actions: {
                        title: '인덱스 속성',
                        name: '인덱스 명',
                        unique: '유니크 여부',
                        index_type: '인덱스 타입',
                        delete_index: '인덱스 삭제',
                    },
                    check_constraint_actions: {
                        title: '체크 제약조건',
                        expression: '표현식',
                        delete: '체크 제약조건 삭제',
                    },
                    table_actions: {
                        title: '테이블 작업',
                        change_schema: '스키마 변경',
                        add_field: '필드 추가',
                        add_index: '인덱스 추가',
                        duplicate_table: '테이블 복제',
                        delete_table: '테이블 삭제',
                    },
                },
                empty_state: {
                    title: '테이블 없음',
                    description: '테이블을 만들어 시작하세요.',
                },
            },
            refs_section: {
                refs: 'Refs',
                filter: '필터',
                collapse: '모두 접기',
                add_relationship: '연관 관계 추가',
                relationships: '연관 관계',
                dependencies: '종속성',
                relationship: {
                    relationship: '연관 관계',
                    primary: '주 테이블',
                    foreign: '관련 테이블',
                    cardinality: '카디널리티',
                    delete_relationship: '제거',
                    switch_tables: '테이블 전환',
                    relationship_actions: {
                        title: '연관 관계 작업',
                        delete_relationship: '연관 관계 삭제',
                    },
                },
                dependency: {
                    dependency: '종속성',
                    table: '테이블',
                    dependent_table: '뷰 테이블',
                    delete_dependency: '삭제',
                    dependency_actions: {
                        title: '종속성 작업',
                        delete_dependency: '뷰 테이블 삭제',
                    },
                },
                empty_state: {
                    title: '연관 관계 없음',
                    description: '연관 관계를 만들어 시작하세요.',
                },
            },

            areas_section: {
                areas: '영역',
                add_area: '영역 추가',
                filter: '필터',
                clear: '필터 지우기',
                no_results: '필터와 일치하는 영역을 찾을 수 없습니다.',

                area: {
                    area_actions: {
                        title: '영역 작업',
                        edit_name: '이름 편집',
                        delete_area: '영역 삭제',
                    },
                },
                empty_state: {
                    title: '영역 없음',
                    description: '영역을 만들어 시작하세요',
                },
            },

            visuals_section: {
                visuals: '시각화',
                tabs: {
                    areas: '영역',
                    notes: '메모',
                },
            },

            notes_section: {
                filter: '필터',
                add_note: '메모 추가',
                no_results: '메모를 찾을 수 없습니다',
                clear: '필터 지우기',
                empty_state: {
                    title: '메모 없음',
                    description:
                        '캔버스에 텍스트 주석을 추가하려면 메모를 만드세요',
                },
                note: {
                    empty_note: '빈 메모',
                    note_actions: {
                        title: '메모 작업',
                        edit_content: '내용 편집',
                        delete_note: '메모 삭제',
                    },
                },
            },

            custom_types_section: {
                custom_types: '사용자 정의 타입',
                filter: '필터',
                clear: '필터 지우기',
                no_results:
                    '필터와 일치하는 사용자 정의 타입을 찾을 수 없습니다.',
                new_type: '새 타입',
                empty_state: {
                    title: '사용자 정의 타입 없음',
                    description:
                        '데이터베이스에서 사용 가능한 사용자 정의 타입이 여기에 표시됩니다',
                },
                custom_type: {
                    kind: '종류',
                    enum_values: '열거형 값',
                    composite_fields: '필드',
                    no_fields: '정의된 필드 없음',
                    no_values: '정의된 열거형 값이 없습니다',
                    field_name_placeholder: '필드 이름',
                    field_type_placeholder: '타입 선택',
                    add_field: '필드 추가',
                    no_fields_tooltip:
                        '이 사용자 정의 타입에 정의된 필드가 없습니다',
                    custom_type_actions: {
                        title: '작업',
                        highlight_fields: '필드 강조 표시',
                        delete_custom_type: '삭제',
                        clear_field_highlight: '강조 표시 지우기',
                    },
                    delete_custom_type: '타입 삭제',
                },
            },
        },

        toolbar: {
            zoom_in: '확대',
            zoom_out: '축소',
            save: '저장',
            show_all: '전체 저장',
            undo: '실행 취소',
            redo: '다시 실행',
            reorder_diagram: '다이어그램 자동 정렬',
            // TODO: Translate
            clear_custom_type_highlight: 'Clear highlight for "{{typeName}}"',
            custom_type_highlight_tooltip:
                'Highlighting "{{typeName}}" - Click to clear',
            highlight_overlapping_tables: '겹치는 테이블 강조 표시',
            filter: '테이블 필터',
        },

        new_diagram_dialog: {
            database_selection: {
                title: '당신의 데이터베이스 종류가 무엇인가요?',
                description:
                    '각 데이터베이스에는 고유한 기능과 특징이 있습니다.',
                check_examples_long: '예제 확인',
                check_examples_short: '예제들',
            },

            import_database: {
                title: '당신의 데이터베이스를 가져오세요',
                database_edition: '데이터베이스 세부 종류:',
                step_1: '데이터베이스에서 아래의 SQL을 실행해주세요:',
                step_2: '이곳에 결과를 붙여넣어주세요 →',
                script_results_placeholder: '이곳에 스크립트 결과를 입력...',
                ssms_instructions: {
                    button_text: 'SSMS을 사용하시는 경우',
                    title: '지침',
                    step_1: '도구 > 옵션 > 쿼리 응답 > SQL Server',
                    step_2: '"결과를 그리드로 표시"를 사용하는 경우 비 XML 데이터에 대해 검색되는 최대 문자 수를 변경합니다. (9999999로 설정)',
                },
                instructions_link: '도움이 필요하신가요? 영상 가이드 보기',
                check_script_result: '스크립트 결과 확인',
            },

            cancel: '취소',
            back: '뒤로가기',
            import_from_file: '파일에서 가져오기',
            empty_diagram: '빈 데이터베이스',
            continue: '계속',
            import: '가져오기',
        },

        open_diagram_dialog: {
            title: '데이터베이스 열기',
            description: '아래의 목록에서 다이어그램을 선택하세요.',
            table_columns: {
                name: '이름',
                created_at: '생성일시',
                last_modified: '최근 수정일시',
                tables_count: '테이블 갯수',
            },
            cancel: '취소',
            open: '열기',
            new_database: '새 데이터베이스',

            diagram_actions: {
                open: '열기',
                duplicate: '복제',
                delete: '삭제',
            },
        },

        export_sql_dialog: {
            title: 'SQL로 내보내기',
            description: '다이어그램 스키마를 {{databaseType}} SQL로 내보내기',
            close: '닫기',
            loading: {
                text: '{{databaseType}} SQL을 AI가 생성하고 있습니다...',
                description: '30초 정도 걸릴 수 있습니다.',
            },
            error: {
                message:
                    'SQL 생성에 실패하였습니다. 잠시후 다시 시도해주세요 계속해서 증상이 발생하는 경우 <0>우리에게 연락해주세요</0>.',
                description:
                    '당신의 OPENAI_TOKEN가 있는 경우, <0>여기에서</0> 메뉴얼을 참고하여 사용하실 수 있습니다.',
            },
        },

        create_relationship_dialog: {
            title: '연관 관계 생성',
            primary_table: '주 테이블',
            primary_field: '주 필드',
            referenced_table: '참조 테이블',
            referenced_field: '참조 필드',
            primary_table_placeholder: '테이블 선택',
            primary_field_placeholder: '필드 선택',
            referenced_table_placeholder: '테이블 선택',
            referenced_field_placeholder: '필드 선택',
            no_tables_found: '테이블을 찾을 수 없습니다',
            no_fields_found: '필드를 찾을 수 없습니다',
            create: '생성',
            cancel: '취소',
        },

        import_database_dialog: {
            title: '현재 다이어그램 가져오기',
            override_alert: {
                title: '데이터베이스 가져오기',
                content: {
                    alert: '이 다이어그램을 가져오면 기존 테이블 및 연관 관계에 영향을 미칩니다.',
                    new_tables:
                        '<bold>{{newTablesNumber}}</bold>개의 신규 테이블 생성됨',
                    new_relationships:
                        '<bold>{{newRelationshipsNumber}}</bold>개의 신규 연관 관계 생성됨',
                    tables_override:
                        '<bold>{{tablesOverrideNumber}}</bold>개의 테이블이 덮어씌워짐',
                    proceed: '정말로 가져오시겠습니까?',
                },
                import: '가져오기',
                cancel: '취소',
            },
        },

        export_image_dialog: {
            title: '이미지로 내보내기',
            description: '내보낼 배율을 선택해주세요:',
            scale_1x: '1x (저화질)',
            scale_2x: '2x (일반 화질)',
            scale_4x: '4x (최고 화질)',
            cancel: '취소',
            export: '내보내기',
            // TODO: Translate
            advanced_options: 'Advanced Options',
            pattern: 'Include background pattern',
            pattern_description: 'Add subtle grid pattern to background.',
            transparent: 'Transparent background',
            transparent_description: 'Remove background color from image.',
        },

        new_table_schema_dialog: {
            title: '스키마 선택',
            description:
                '현재 여러 스키마가 표시됩니다. 새 테이블을 위해 하나를 선택합니다.',
            cancel: '취소',
            confirm: 'Confirm',
        },

        update_table_schema_dialog: {
            title: '스키마 변경',
            description: '"{{tableName}}" 테이블 스키마를 수정합니다',
            cancel: '취소',
            confirm: '변경',
        },

        create_table_schema_dialog: {
            title: '새 스키마 생성',
            description:
                '아직 스키마가 없습니다. 테이블을 정리하기 위해 첫 번째 스키마를 생성하세요.',
            create: '생성',
            cancel: '취소',
        },

        star_us_dialog: {
            title: '개선할 수 있도록 도와주세요!',
            description:
                'GitHub에 별을 찍어주시겠습니까? 클릭 한번이면 됩니다!',
            close: '아직은 괜찮아요',
            confirm: '당연하죠!',
        },
        export_diagram_dialog: {
            title: '다이어그램 내보내기',
            description: '내보낼 형식을 선택해주세요:',
            format_json: 'JSON',
            cancel: '취소',
            export: '내보내기',
            error: {
                title: '다이어그램 내보내기 오류',
                description:
                    '무언가 문제가 발생하였습니다. 도움이 필요하신 경우 support@chartdb.io으로 연락해주세요.',
            },
        },
        import_diagram_dialog: {
            title: '다이어그램 가져오기',
            description: '아래에 다이어그램 JSON을 첨부해주세요:',
            cancel: '취소',
            import: '가져오기',
            error: {
                title: '다이어그램 가져오기 오류',
                description:
                    '다이어그램 JSON이 유효하지 않습니다. JSON이 올바른 형식인지 확인해주세요. 도움이 필요하신 경우 support@chartdb.io으로 연락해주세요.',
            },
        },
        // TODO: Translate
        import_dbml_dialog: {
            example_title: 'Import Example DBML',
            title: 'Import DBML',
            description: 'Import a database schema from DBML format.',
            import: 'Import',
            cancel: 'Cancel',
            skip_and_empty: 'Skip & Empty',
            show_example: 'Show Example',
            error: {
                title: 'Error',
                description: 'Failed to parse DBML. Please check the syntax.',
            },
        },
        relationship_type: {
            one_to_one: '일대일 (1:1)',
            one_to_many: '일대다 (1:N)',
            many_to_one: '다대일 (N:1)',
            many_to_many: '다대다 (N:N)',
        },

        canvas_context_menu: {
            new_table: '새 테이블',
            new_view: '새 뷰',
            new_relationship: '새 연관관계',
            new_area: '새 영역',
            new_note: '새 메모',
        },

        table_node_context_menu: {
            edit_table: '테이블 수정',
            duplicate_table: '테이블 복제',
            delete_table: '테이블 삭제',
            add_relationship: 'Add Relationship', // TODO: Translate
            move_to_area: '영역으로 이동',
            no_area: '영역 없음',
        },

        canvas: {
            all_tables_hidden: '모든 테이블이 숨겨져 있습니다',
            show_all_tables: '모두 표시',
        },

        canvas_filter: {
            title: '테이블 필터',
            search_placeholder: '테이블 검색...',
            group_by_schema: '스키마별 그룹화',
            group_by_area: '영역별 그룹화',
            no_tables_found: '테이블을 찾을 수 없습니다',
            empty_diagram_description: '시작하려면 테이블을 만드세요',
            no_tables_description: '검색 또는 필터를 조정해 보세요',
            clear_filter: '필터 지우기',
        },

        snap_to_grid_tooltip: '그리드에 맞추기 ({{key}}를 누른채 유지)',

        tool_tips: {
            double_click_to_edit: '더블클릭하여 편집',
        },

        language_select: {
            change_language: '언어',
        },

        on: '켜기',
        off: '끄기',
    },
};

export const ko_KRMetadata: LanguageMetadata = {
    name: 'Korean',
    nativeName: '한국어',
    code: 'ko_KR',
};
