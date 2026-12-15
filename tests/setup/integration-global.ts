import { pushSchema, testDatabaseUrl } from './test-db'

export default function setup() {
  pushSchema(testDatabaseUrl('labnote_test'))
}
