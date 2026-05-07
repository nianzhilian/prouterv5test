import React,{useEffect,useRef,useState} from 'react'
import { BrowserRouter as Router, Route, Link,NavLink,Switch,Redirect,useHistory,useRouteMatch } from 'react-router-dom'

const obj = {
  isLogin:false
}

function DjsRouter(props){
  console.log(props)
  const [count, setcount] = useState(10)
  useEffect(() => {
    let timeId = setInterval(() => {
      if(count == 0){
        clearInterval(timeId)
        return;
      }
      setcount((prev)=>prev-1)
    }, 1000);
    return () => {
      console.log('组件进行销毁时候调用')
      clearInterval(timeId)
    };
  }, [])
  return (
    <>
    <div>
      您没有登录系统将{count}s
      后自动跳转到登录页
    </div>
    <p onClick={()=>{
      props.history.push({
          pathname:'/login',
          hash:`#${props.target}`,
          state:{from:props.target}
      })
    }}>
      立即跳转
    </p>
    {
      count == 0 && (
        <Redirect to={{
          pathname:'/login',
          hash:`#${props.target}`,
          state:{from:props.target}
        }} />
      )
    }
    </>
  )
}

function Protocted({component:Component,...rest}){
  return <Route render={(values)=>{
    if(!obj.isLogin){
      return <DjsRouter {...values} target={values.location.pathname} />
    }
    return (
      <Component {...rest} />
    )
  }} />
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
        history.push(props.location?.state?.from);
      }}>登录</button>
    </div>
  )
}

function Admin(props){
  const history = useHistory();
  return (
    <div>
      这是首页
      <button onClick={()=>{
        obj.isLogin = true;
        history.replace('/login')
      }}>
        退出
      </button>
    </div>
  )
}

function App(){
  return (
    <Router>
      <Switch>
        <Route path="/login" component={Login} />
        <Protocted path="/admin" component={Admin} />
      </Switch>
      
    </Router>
  )
}

export default App
