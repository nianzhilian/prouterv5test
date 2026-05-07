import React,{useEffect,useRef,useState} from 'react'
import { BrowserRouter as Router, Route, Link,NavLink,Switch,Redirect,useHistory,useRouteMatch,useLocation } from 'react-router-dom'

//增加路由配置项



const obj = {
  isLogin:false
}

function DjsRouter(props){
  console.log(props)
  const [count, setcount] = useState(10)
  useEffect(() => {
    let timeId = setInterval(() => {
      setcount((prev) => {
        // 倒计时结束，直接手动跳转（不受路由渲染影响）
        if (prev === 1) {
          clearInterval(timeId);
          // props.history.push({
          //   pathname: '/login',
          //   state: { from: props.target }
          // });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      clearInterval(timeId)
    };
  }, [props.history, props.target])
  return (
    <>
    <div>
      您没有登录系统将{count}s
      后自动跳转到登录页
    </div>
    <p onClick={()=>{
      props.history.push({
          pathname:'/login',
          // hash:`#${props.target}`,
          state:{from:props.target}
      })
    }}>
      立即跳转
    </p>
    {
      count == 0 && (
        <Redirect to={{
          pathname:'/login',
          // hash:`#${props.target}`,
          state:{from:props.target}
        }} />
      )
    }
    </>
  )
}



function Login(props){
  console.log(props);
  const match = useRouteMatch();
  const history = useHistory();
  console.log(match);
  return (
    <div>
      这是登录页面
      <button onClick={()=>{
        obj.isLogin = true;
        if(props.location.state?.from){
          history.replace(props.location.state.from)
        }else{
          history.replace('/')
        }
        
      }}>登录</button>
    </div>
  )
}



function Layout(props){
  console.log(props)
  return (
    <div>
      <aside>
        <NavLink to={{
          pathname:'/'
        }}  style={{paddingLeft: '10px'}}>
          首页
        </NavLink>
        <NavLink to={{
          pathname:'/about'
        }} style={{paddingLeft: '10px'}}>
          关于页面
        </NavLink>
      </aside>
      <div className='main'>
        {props.children}
      </div>
    </div>
  )
}

function Index(props){
  return (
    <div>
      这是真正得首页
    </div>
  )
}

function About(props){
  return (
    <div>
      这是关于页面
    </div>
  )
}

const RouterConfig = [
  {
    path:'/login',
    component:Login,
    auth: false
  },
  {
    path:'/',
    component:Layout,
    childrens:[
      {
        path:'/',
        component:Index,
        auth:true
      },
      {
        path:'about',
        component:About,
        auth:true
      }
    ],
    auth: true
  }
];


function getConfigs(routers,url){
  if(!Array.isArray(routers)){
    return null;
  }
  let purl = url || '';
  const list  = routers.map((item,index)=>{
    let baseUrl = purl +  item.path;
    console.log("baseUrl:"+baseUrl)
    const {component:Component,children,...rest} = item;
    return (
      <Route key={index} path = {baseUrl} render={(values)=>{
        if(item.auth && !obj.isLogin){
          console.log('走这里')
          return <DjsRouter {...values} target={values.location.pathname} />
        }
        return <Component {...values}>
          {
            getConfigs(item.childrens,baseUrl)
          }
        </Component>
      }}>

      </Route>
    )
  })
  console.log(list)
  return (
    <Switch>
      {list}
    </Switch>
  )
}

// /访问的时候 匹配到layout  此时整个系统还停留在layout层  登录还没有被匹配渲染 
// Redirect 是组件  必须要等到路由渲染 匹配之后  才能进行跳转。
// 路由守卫
function RootRoute(){
  return (
    <>
    {getConfigs(RouterConfig)}
    </>
  )
}

function Navgate(props){
  return (
    <>
    <NavLink to='/login'>登录页</NavLink>
    <NavLink to='/'>首页</NavLink>
    </>
  )
}

function RouterGuard(props){
  const history = useHistory();
  const location = useLocation();
  console.log(history)
  console.log(location)
  const lref = useRef();
  const lblock = useRef();
  useEffect(()=>{
    lref.current = history.listen(function(newlocation,action){
      props.onBeforeChange && props.onBeforeChange(location,newlocation,action)
    })
    lblock.current = history.block(function(newlocation,action){
      return '是否允许跳转2'
    })
    return ()=>{
      if(lref.current) lref.current();
      if(lblock.current) lblock.current();
    }
  },[history,location])
  return props.children
}

function App(){
  // getUserConfirmation={(msg,cb)=>{
  //     cb(msg)
  //   }}
  return (
    <Router getUserConfirmation={(msg,cb)=>{
      cb(window.confirm(msg))
    }}>
      <Navgate />
      <RouterGuard onBeforeChange={(oldLocation,newLocation,action)=>{
        console.log(`路由跳转从${oldLocation.pathname}跳转到${newLocation.pathname},跳转方式:${action}`)
      }}>
        <Switch>
          {/* <Route path="/login" component={Login} />
          <Route path='/' component={Layout} /> */}
          <RootRoute />
        </Switch>
      </RouterGuard>
    </Router>
  )
}

export default App
