# dsh-dotnet-ef-hardener

Zero-token C# ASP.NET Core & EF Core security auditor: flags FromSqlRaw($"...") SQLi, BinaryFormatter.Deserialize RCE, ServerCertificateCustomValidationCallback returning true TLS bypass, AllowAnyOrigin().AllowCredentials() CORS, and [AllowAnonymous] on destructive write endpoints.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `dotnet_ef_hardener_scan`: Scan C# .cs files for FromSqlRaw SQLi, BinaryFormatter RCE, TLS cert bypasses, AllowAnyOrigin+AllowCredentials CORS, and [AllowAnonymous] writes.
- `dotnet_ef_hardener_generate_program`: Generate hardened ASP.NET Core CORS, HSTS & JSON-serializer setup from 'origin=https://app.example.com maxBodyMb=5'.

## Develop

```bash
npm run check
```

## License

MIT
