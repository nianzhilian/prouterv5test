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

export default RouterConfig;