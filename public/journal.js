async function request(path, method = 'GET', data) {
  const response = await fetch('/api/' + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (response.status === 204) return
  const result = await response.json()
  if (!response.ok) throw Error(result.error)
  return result
}

Vue.createApp({
  data: () => ({ dives: [], draft: {}, error: '' }),
  computed: {
    deepest() { return this.dives.reduce((max,d) => Math.max(max,d.depthMeters),0) },
    total() { return this.dives.reduce((sum,d) => sum + d.minutes,0) }
  },
  mounted() { this.refresh() },
  methods: {
    async refresh(action) {
      this.error = ''
      try {
        if (action) await action()
        this.dives = await request('dives')
      } catch (error) {
        this.error = error.message
        window.scrollTo(0,0)
      }
    },
    edit(d) {
      this.draft = { ...d }
      document.querySelector('#new').scrollIntoView()
    },
    save() {
      const { id, ...fields } = this.draft
      this.refresh(async () => {
        await request(id ? 'dives/' + id : 'dives', id ? 'PUT' : 'POST', fields)
        this.draft = {}
      })
    },
    remove(d) {
      if (confirm('Delete the dive at ' + d.site + '?')) this.refresh(async () => {
        await request('dives/' + d.id, 'DELETE')
        if (this.draft.id === d.id) this.draft = {}
      })
    }
  }
}).mount('#journal')
