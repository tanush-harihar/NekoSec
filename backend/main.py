from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import socket
import ssl
import hashlib
import whois
import dns.resolver
import requests
import subprocess
import json
import re
from datetime import datetime
from typing import Optional, List
import concurrent.futures

app = FastAPI(title="CyberSec Toolkit API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Models ───────────────────────────────────────────────
class PortScanRequest(BaseModel):
    host: str
    start_port: int = 1
    end_port: int = 1024

class WHOISRequest(BaseModel):
    domain: str

class DNSRequest(BaseModel):
    domain: str
    record_type: str = "A"

class SubdomainRequest(BaseModel):
    domain: str

class HeaderRequest(BaseModel):
    url: str

class SSLRequest(BaseModel):
    hostname: str
    port: int = 443

class HashRequest(BaseModel):
    text: str
    algorithm: str = "sha256"

class HashCrackRequest(BaseModel):
    hash_value: str
    algorithm: str = "md5"
    wordlist: List[str]

class PasswordRequest(BaseModel):
    password: str

class URLReputationRequest(BaseModel):
    url: str

# ─── Port Scanner ─────────────────────────────────────────
def scan_port(host, port):
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(0.5)
            result = s.connect_ex((host, port))
            if result == 0:
                try:
                    service = socket.getservbyport(port)
                except:
                    service = "unknown"
                return {"port": port, "status": "open", "service": service}
    except:
        pass
    return None

@app.post("/api/port-scan")
def port_scan(req: PortScanRequest):
    try:
        ip = socket.gethostbyname(req.host)
        open_ports = []
        ports = range(req.start_port, min(req.end_port + 1, req.start_port + 500))
        with concurrent.futures.ThreadPoolExecutor(max_workers=100) as executor:
            futures = {executor.submit(scan_port, ip, port): port for port in ports}
            for future in concurrent.futures.as_completed(futures):
                result = future.result()
                if result:
                    open_ports.append(result)
        open_ports.sort(key=lambda x: x["port"])
        return {"host": req.host, "ip": ip, "open_ports": open_ports, "scanned": len(list(ports))}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ─── WHOIS ────────────────────────────────────────────────
@app.post("/api/whois")
def whois_lookup(req: WHOISRequest):
    try:
        w = whois.whois(req.domain)
        return {
            "domain": req.domain,
            "registrar": str(w.registrar) if w.registrar else "N/A",
            "creation_date": str(w.creation_date) if w.creation_date else "N/A",
            "expiration_date": str(w.expiration_date) if w.expiration_date else "N/A",
            "name_servers": list(w.name_servers) if w.name_servers else [],
            "status": str(w.status) if w.status else "N/A",
            "country": str(w.country) if hasattr(w, 'country') else "N/A",
            "org": str(w.org) if hasattr(w, 'org') and w.org else "N/A",
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ─── DNS Lookup ───────────────────────────────────────────
@app.post("/api/dns")
def dns_lookup(req: DNSRequest):
    try:
        records = []
        resolver = dns.resolver.Resolver()
        answers = resolver.resolve(req.domain, req.record_type)
        for rdata in answers:
            records.append(str(rdata))
        return {"domain": req.domain, "record_type": req.record_type, "records": records}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ─── Subdomain Enumeration ────────────────────────────────
COMMON_SUBDOMAINS = [
    "www", "mail", "ftp", "admin", "api", "dev", "staging", "test",
    "blog", "shop", "store", "cdn", "static", "images", "img",
    "portal", "vpn", "remote", "secure", "login", "app", "mobile",
    "m", "ns1", "ns2", "smtp", "pop", "imap", "webmail", "mx",
    "beta", "demo", "docs", "help", "support", "status", "monitor"
]

def check_subdomain(subdomain, domain):
    hostname = f"{subdomain}.{domain}"
    try:
        ip = socket.gethostbyname(hostname)
        return {"subdomain": hostname, "ip": ip, "status": "found"}
    except:
        return None

@app.post("/api/subdomains")
def subdomain_enum(req: SubdomainRequest):
    found = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=50) as executor:
        futures = {executor.submit(check_subdomain, sub, req.domain): sub for sub in COMMON_SUBDOMAINS}
        for future in concurrent.futures.as_completed(futures):
            result = future.result()
            if result:
                found.append(result)
    return {"domain": req.domain, "found": found, "total": len(found)}

# ─── Security Headers ─────────────────────────────────────
SECURITY_HEADERS = [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "X-XSS-Protection",
    "Referrer-Policy",
    "Permissions-Policy",
    "Cache-Control",
]

@app.post("/api/headers")
def analyze_headers(req: HeaderRequest):
    try:
        url = req.url if req.url.startswith("http") else f"https://{req.url}"
        response = requests.get(url, timeout=10, allow_redirects=True)
        headers = dict(response.headers)
        analysis = []
        for h in SECURITY_HEADERS:
            present = h in headers or h.lower() in {k.lower(): v for k, v in headers.items()}
            value = headers.get(h, headers.get(h.lower(), "Not set"))
            analysis.append({
                "header": h,
                "present": present,
                "value": value if present else "Missing",
                "risk": "low" if present else "high"
            })
        score = sum(1 for a in analysis if a["present"])
        return {
            "url": url,
            "status_code": response.status_code,
            "score": score,
            "max_score": len(SECURITY_HEADERS),
            "headers": analysis,
            "grade": "A" if score >= 7 else "B" if score >= 5 else "C" if score >= 3 else "F"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ─── SSL Certificate ──────────────────────────────────────
@app.post("/api/ssl")
def ssl_check(req: SSLRequest):
    try:
        context = ssl.create_default_context()
        with socket.create_connection((req.hostname, req.port), timeout=10) as sock:
            with context.wrap_socket(sock, server_hostname=req.hostname) as ssock:
                cert = ssock.getpeercert()
                cipher = ssock.cipher()
                version = ssock.version()
                subject = dict(x[0] for x in cert.get('subject', []))
                issuer = dict(x[0] for x in cert.get('issuer', []))
                not_before = cert.get('notBefore', 'N/A')
                not_after = cert.get('notAfter', 'N/A')
                san = [x[1] for x in cert.get('subjectAltName', [])]
                expiry = datetime.strptime(not_after, '%b %d %H:%M:%S %Y %Z')
                days_left = (expiry - datetime.utcnow()).days
                return {
                    "hostname": req.hostname,
                    "valid": True,
                    "subject": subject,
                    "issuer": issuer,
                    "not_before": not_before,
                    "not_after": not_after,
                    "days_until_expiry": days_left,
                    "san": san,
                    "cipher": cipher[0] if cipher else "N/A",
                    "tls_version": version,
                    "expired": days_left < 0,
                    "expiring_soon": 0 <= days_left <= 30,
                }
    except ssl.SSLCertVerificationError as e:
        return {"hostname": req.hostname, "valid": False, "error": str(e)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ─── Hash Generator ───────────────────────────────────────
@app.post("/api/hash")
def generate_hash(req: HashRequest):
    algorithms = {
        "md5": hashlib.md5,
        "sha1": hashlib.sha1,
        "sha256": hashlib.sha256,
        "sha512": hashlib.sha512,
    }
    results = {}
    if req.algorithm == "all":
        for name, func in algorithms.items():
            results[name] = func(req.text.encode()).hexdigest()
    else:
        if req.algorithm not in algorithms:
            raise HTTPException(status_code=400, detail="Unsupported algorithm")
        results[req.algorithm] = algorithms[req.algorithm](req.text.encode()).hexdigest()
    return {"input": req.text, "hashes": results}

# ─── Hash Cracker ─────────────────────────────────────────
@app.post("/api/hash-crack")
def crack_hash(req: HashCrackRequest):
    algorithms = {
        "md5": hashlib.md5,
        "sha1": hashlib.sha1,
        "sha256": hashlib.sha256,
        "sha512": hashlib.sha512,
    }
    if req.algorithm not in algorithms:
        raise HTTPException(status_code=400, detail="Unsupported algorithm")
    func = algorithms[req.algorithm]
    for word in req.wordlist:
        if func(word.encode()).hexdigest() == req.hash_value.lower():
            return {"found": True, "hash": req.hash_value, "plaintext": word, "algorithm": req.algorithm}
    return {"found": False, "hash": req.hash_value, "plaintext": None, "algorithm": req.algorithm, "tried": len(req.wordlist)}

# ─── Password Strength ────────────────────────────────────
@app.post("/api/password-strength")
def password_strength(req: PasswordRequest):
    p = req.password
    checks = {
        "length_8": len(p) >= 8,
        "length_12": len(p) >= 12,
        "length_16": len(p) >= 16,
        "uppercase": bool(re.search(r'[A-Z]', p)),
        "lowercase": bool(re.search(r'[a-z]', p)),
        "digits": bool(re.search(r'\d', p)),
        "special": bool(re.search(r'[^a-zA-Z0-9]', p)),
        "no_spaces": ' ' not in p,
        "no_common": p.lower() not in ["password", "123456", "qwerty", "admin", "letmein"],
    }
    score = sum(checks.values())
    if score <= 3: strength = "Very Weak"
    elif score <= 5: strength = "Weak"
    elif score <= 7: strength = "Moderate"
    elif score <= 8: strength = "Strong"
    else: strength = "Very Strong"
    entropy = len(set(p)) * len(p) * 0.1
    return {"password_length": len(p), "score": score, "max_score": len(checks), "strength": strength, "checks": checks, "entropy_estimate": round(entropy, 2)}

# ─── URL Reputation ───────────────────────────────────────
@app.post("/api/url-reputation")
def url_reputation(req: URLReputationRequest):
    url = req.url.strip()
    suspicious_patterns = [
        r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}',
        r'(bit\.ly|tinyurl|t\.co|goo\.gl)',
        r'(login|signin|verify|account|update|secure|bank)',
        r'\.(tk|ml|ga|cf|gq)$',
        r'[a-z0-9]{20,}',
    ]
    flags = []
    for pattern in suspicious_patterns:
        if re.search(pattern, url, re.IGNORECASE):
            flags.append(f"Matched suspicious pattern: {pattern}")
    is_https = url.startswith("https://")
    has_suspicious = len(flags) > 0
    risk = "High" if (has_suspicious and not is_https) else "Medium" if has_suspicious else "Low" if is_https else "Medium"
    return {
        "url": url,
        "is_https": is_https,
        "suspicious_patterns": flags,
        "risk_level": risk,
        "note": "For full reputation data, integrate VirusTotal or URLScan API keys"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
