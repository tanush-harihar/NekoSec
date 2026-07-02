import axios from 'axios'

const BASE = 'http://127.0.0.1:8000/api'

const api = axios.create({ baseURL: BASE, timeout: 30000 })

export const portScan = (host, start_port, end_port) =>
  api.post('/port-scan', { host, start_port, end_port }).then(r => r.data)

export const whoisLookup = (domain) =>
  api.post('/whois', { domain }).then(r => r.data)

export const dnsLookup = (domain, record_type) =>
  api.post('/dns', { domain, record_type }).then(r => r.data)

export const subdomainEnum = (domain) =>
  api.post('/subdomains', { domain }).then(r => r.data)

export const analyzeHeaders = (url) =>
  api.post('/headers', { url }).then(r => r.data)

export const sslCheck = (hostname, port = 443) =>
  api.post('/ssl', { hostname, port }).then(r => r.data)

export const generateHash = (text, algorithm) =>
  api.post('/hash', { text, algorithm }).then(r => r.data)

export const crackHash = (hash_value, algorithm, wordlist) =>
  api.post('/hash-crack', { hash_value, algorithm, wordlist }).then(r => r.data)

export const checkPassword = (password) =>
  api.post('/password-strength', { password }).then(r => r.data)

export const urlReputation = (url) =>
  api.post('/url-reputation', { url }).then(r => r.data)
