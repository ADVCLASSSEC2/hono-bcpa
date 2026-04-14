import { Hono } from 'hono'

const app = new Hono()

app.get('/test', (c) => {
  return c.text('working')
})

app.get('/', (c) => {
  return c.text('Server is running')
})

type user={
  id: string 
  name: string 
  email:string 
  password:string 
}
 const users:user[]=[]
 app.get('/users', (c)=>{
   return c.json(users)
 })

 app.get('/users/:id',(c)=>{
 const id =c.req.param('id')
 const user = users.find((user)=>user.id===id)
if (!user){
  return c.json({error:'User not found '},404)
}
return c.json(user)

 })
app.post ('/signup', async (c)=>{
  const body =await c.req.json()
  const{ name, email,password}=body
  const existingUser = users.find((user)=>user.email===email)
  if (existingUser){
    return c.json({ error:'Email already exists'},400)
  }
    const newUser:user = {
      id: Date.now().toString(),
      name,
      email,
      password
    }
  
  users.push(newUser)
  const{ password: _, ...userwithoutpassword}=newUser
  return c.json( userwithoutpassword)

}
)

app.post ('/signin', async (c)=>{
  const body =await c.req.json()
  const{ email,password}=body
  const user = users.find((user)=>user.email===email)
  if (!user){
    return c.json({ error:'user not found '},404)
  }
   if (user.password!== password){
    return c.json ({ error : 'INvalid cridentials '},401 )
   }
  return c.json ({
    message:'login successful',
    user:{
      id: user.id ,
      name: user.name,
      email: user.email 
    },
  })
})


export default app
