import mongoose from 'mongoose'

export async function connectTestDatabase() {
  const uri = process.env.MONGO_TEST_URI
  if (!uri) throw new Error('Set MONGO_TEST_URI to a dedicated test database before running tests.')

  const databaseName = decodeURIComponent(new URL(uri).pathname.slice(1).split('/')[0] || '')
  if (!/_test$/i.test(databaseName)) {
    throw new Error('MONGO_TEST_URI database name must end in _test.')
  }

  process.env.JWT_SECRET = 'dreamxi-test-access-secret'
  process.env.JWT_REFRESH_SECRET = 'dreamxi-test-refresh-secret'
  await mongoose.connect(uri)
}

export async function disconnectTestDatabase() {
  if (mongoose.connection.readyState === 1) await mongoose.disconnect()
}
