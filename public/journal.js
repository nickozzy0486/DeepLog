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
  data: () => ({ user:null, username:'', password:'', registering:false, dives: [], draft: {}, error: '' }),
  computed: {
    admin() { return this.user?.role === 'admin' },
    deepest() { return this.dives.reduce((max,d) => Math.max(max,d.depthMeters),0) },
    total() { return this.dives.reduce((sum,d) => sum + d.minutes,0) }
  },
  mounted() { this.refresh() },
  methods: {
    authenticate() {
      this.refresh(async () => {
        const credentials = {username:this.username,password:this.password}
        this.password = ''
        if (this.registering) {
          await request('auth/register','POST',credentials)
          this.registering = false
        }
        await request('auth/login','POST',credentials)
      })
    },
    logout() {
      this.refresh(async () => {
        await request('auth/logout','POST')
        this.draft = {}
        this.user = null
      })
    },
    async refresh(action) {
      this.error = ''
      try {
        if (action) await action()
        this.user = (await request('auth/session')).user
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
