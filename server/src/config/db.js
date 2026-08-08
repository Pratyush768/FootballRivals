import mongoose from 'mongoose'

// Doesn't crash the process if MongoDB isn't reachable — routes that can
// (squads, for example) fall back to static data so the app is still
// usable while you get Mongo set up. Routes that truly need the DB
// (auth, saved teams) will return a clear error instead of a silent hang.
export async function connectDB() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    console.warn('⚠️   No MONGO_URI set — running without a database. Squads will use static fallback data; auth/profile features need MongoDB.')
    return false
  }

  // Catch the most common copy-paste mistake early with a clear message
  // instead of a cryptic driver error.
  if (uri.includes('YOUR_USER') || uri.includes('YOUR_PASSWORD') || uri.includes('<password>')) {
    console.error('❌  MONGO_URI still contains placeholder text (YOUR_USER / YOUR_PASSWORD). Replace it with your real Atlas username and password.')
    return false
  }

  try {
    const conn = await mongoose.connect(uri, {
      dbName: 'dreamxi',
      serverSelectionTimeoutMS: 8000, // fail fast instead of hanging for 30s
    })
    console.log(`✅  MongoDB connected: ${conn.connection.host}`)
    return true
  } catch (err) {
    // This exact TLS handshake failure is a well-known Node-on-Windows +
    // Atlas issue — it's almost never your credentials or Atlas config.
    // Node picks IPv6 first on some Windows setups and the handshake dies
    // partway through. Forcing IPv4 fixes it in the vast majority of cases,
    // so we retry once with that before giving up.
    const isTlsHandshakeError =
      err.message.includes('SSL routines') ||
      err.message.includes('tlsv1 alert') ||
      err.message.includes('ssl3_read_bytes')

    if (isTlsHandshakeError) {
      console.warn('⚠️   TLS handshake failed — retrying over IPv4 (common fix for this on Windows)…')
      try {
        const conn = await mongoose.connect(uri, {
          dbName: 'dreamxi',
          serverSelectionTimeoutMS: 8000,
          family: 4, // force IPv4
        })
        console.log(`✅  MongoDB connected: ${conn.connection.host} (via IPv4 retry)`)
        return true
      } catch (retryErr) {
        console.error(`❌  MongoDB connection failed: ${retryErr.message}`)
        console.error('   → This is a TLS handshake error between Node and Atlas, not your username/password. Try, in order:')
        console.error('     1. Update Node.js to the latest LTS (node -v — Atlas needs 18.x+, and older 18/20 builds on Windows have known OpenSSL bugs). https://nodejs.org')
        console.error('     2. Temporarily disable antivirus/VPN "SSL/HTTPS scanning" (Kaspersky, ESET, Avast, and some corporate VPNs intercept TLS and break this handshake) and retry.')
        console.error('     3. Check your system clock is correct — a wrong date fails TLS certificate validation.')
        console.error('     4. If on a restrictive network, try a mobile hotspot to rule out a firewall blocking outbound TLS on port 27017.')
        console.warn('⚠️   Continuing without a database — squads will use static fallback data.')
        return false
      }
    }

    console.error(`❌  MongoDB connection failed: ${err.message}`)
    // The other common causes:
    if (err.message.includes('bad auth') || err.message.includes('Authentication failed')) {
      console.error('   → Wrong username/password in MONGO_URI. Re-check them in Atlas → Database Access.')
    } else if (err.message.includes('ENOTFOUND') || err.message.includes('querySrv')) {
      console.error('   → The cluster hostname in MONGO_URI looks wrong, or DNS is blocked on this network.')
    } else if (err.message.includes('timed out') || err.message.includes('ETIMEDOUT') || err.name === 'MongooseServerSelectionError') {
      console.error('   → Most likely your Atlas IP Access List doesn\'t include this server\'s IP. In Atlas → Network Access, add 0.0.0.0/0 (allow from anywhere) for cloud deploys.')
    }
    console.warn('⚠️   Continuing without a database — squads will use static fallback data.')
    return false
  }
}
