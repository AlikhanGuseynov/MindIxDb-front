# API Service Generator

Generate a complete API service with DTOs following the project's architecture patterns.

## Usage

```bash
/api-service-gen <domain-name> [--endpoints=<endpoint1,endpoint2,...>]
```

Examples:
- `/api-service-gen user` - Generate basic CRUD service for "user" domain
- `/api-service-gen analytics --endpoints=getStats,getReport` - Generate service with custom endpoints

## What This Skill Does

1. **Creates API Service** in `src/api/{domain}/{domain}.service.ts`
   - Injectable with `providedIn: 'root'`
   - Injects `HttpClient` and `AppConfigService`
   - Implements requested CRUD methods
   - Follows method naming conventions from `codex/api_usage.yaml`

2. **Generates Request DTOs** in `src/api/{domain}/models/*.req.ts`
   - TypeScript classes with default values
   - Follows naming: `Create{Domain}Req`, `Update{Domain}Req`, etc.
   - Uses path aliases for imports

3. **Generates Response DTOs** in `src/api/{domain}/models/*.res.ts`
   - TypeScript classes/interfaces with default values
   - Follows naming: `{Domain}Res`
   - Proper typing and initialization

4. **Checks swagger.json** (if endpoint details needed)
   - Validates endpoint exists in `codex/swagger.json`
   - Extracts request/response schemas
   - Maps to TypeScript types

## Architecture Rules

### Service Pattern
```typescript
@Injectable({ providedIn: 'root' })
export class {Domain}Service {
  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/{domains}`;
  }

  // Standard methods: list, getById, create, update, delete
  // Custom methods: search, run, upload, download
}
```

### DTO Pattern (Request)
```typescript
export class Create{Domain}Req {
  field1: string = '';
  field2: number | null = null;
  field3: string[] = [];
}
```

### DTO Pattern (Response)
```typescript
export class {Domain}Res {
  id = '';
  name = '';
  createdAt = '';
  // nested objects as interfaces or classes
}

export interface {Domain}ResNested {
  field: string;
}
```

### Standard Method Names
- `list()` - GET all resources
- `getById(id: string)` - GET single resource
- `create(body: Create{Domain}Req)` - POST new resource
- `update(id: string, body: Update{Domain}Req)` - PUT update resource
- `delete(id: string)` - DELETE resource
- `search(params)` - POST search/filter
- `run(params)` - POST execute action
- `upload(file)` - POST file upload
- `download(id)` - GET file download

## Required Checks

Before generating:
1. Check if `src/api/{domain}/` already exists - ask user if should overwrite
2. Review `codex/swagger.json` for endpoint definitions
3. Identify dependencies (enums, shared models) from swagger
4. Ensure all path aliases are correct (`@api/`, `@shared/enums/`, etc.)

After generating:
1. Create barrel export if needed: `src/api/{domain}/index.ts`
2. Verify no duplicate DTOs across domains
3. Check imports use path aliases, not relative paths
4. Ensure all Observable types are properly imported from 'rxjs'

## Anti-Patterns to Avoid

- ❌ HTTP calls in components
- ❌ Mixing Req and Res DTOs
- ❌ UI logic in services
- ❌ Relative imports (use path aliases)
- ❌ Uninitialized DTO fields
- ❌ Missing Observable<> return types

## Files Generated

```
src/api/{domain}/
├── {domain}.service.ts
└── models/
    ├── create-{domain}.req.ts
    ├── update-{domain}.req.ts (if different from create)
    ├── {domain}.res.ts
    └── (other specific DTOs as needed)
```

## Integration Points

- Swagger spec: `codex/swagger.json`
- API standards: `codex/api_usage.yaml`
- Path aliases: `tsconfig.json`
- Shared enums: `src/app/shared/enums/`
- Shared models: `src/app/shared/models/`

## Post-Generation Steps

Remind user to:
1. Update component to inject and use the new service
2. Add error handling in component template
3. Consider adding facade/store if state is shared across components
4. Test the API endpoints with the backend
