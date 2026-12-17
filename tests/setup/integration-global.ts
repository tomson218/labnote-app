import { pushSchema, testDatabaseUrl } from '@tests/setup/test-db'

export default function setup() {
	pushSchema(testDatabaseUrl('labnote_test'))
}
