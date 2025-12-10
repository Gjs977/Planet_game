//planet.js불러오기
import { PLANETS } from "./planets.js";

//matter-a~~불러오기
Matter.use('matter-attractors');

//모듈 불러오기

var Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    World = Matter.World,
    Bodies = Matter.Bodies,
    Body = Matter.Body,
    Events = Matter.Events,
    Composite = Matter.Composite;


//엔진, 월드 선언
const engine = Engine.create();
const world = engine.world;

//엔진 중력 설정
engine.gravity.scale=0;

//렌더 선언
const render = Render.create({
    element : document.body,
    engine : engine,
    options : {
        width : 1000,
        height : 600,
        wireframes : false, 
    }
})


//실행
Render.run(render);
Runner.run(engine);

//중심점 만들기
const centerGravity = Bodies.circle(700, 300, 30, {
    //고정
    isStatic : true,
    //렌더
    render : {
        //투명으로 저장
        fillStyle : 'transparent',
        //선색
        strokeStyle : '#8888CC',
        //선 굵기
        lineWidth : 3,
    },
    //플러그인 적용
    plugin : {
        attractors: [
            function(bodyA, bodyB){
                return {
                    x: (bodyA.position.x - bodyB.position.x) * 0.000005,
                    y: (bodyA.position.y - bodyB.position.y) * 0.000005
                }
            }
        ]
    }
})

const deadCircle = Bodies.circle(700, 300, 300, {
    name : "deadCircle",
    isStatic : true,
    isSensor : true,
    render : {
        fillStyle : 'transparent',
        strokeStyle : 'red',
        lineWidth : 1,
    }
})

World.add(world, [centerGravity, deadCircle]);

//중심점 배치
World.add(world, centerGravity);

//행성 행성 함수
let shootingPlanet;

const createPlanet = () => {

    //Math.radnom은 0~1까지의 무작위 숫자 생성
    const index = Math.floor(Math.random()*2);

    //불러온 Planet값 적용하기
    const planet = PLANETS[index];

    shootingPlanet = Bodies.circle(200, 300, planet.radius, {
        name : "planet",
        isStatic : true,
        //이미지 적용
        render: {
            sprite: {
                texture: `./img/${planet.name}.png`,
            },
        },
        index: index,
    });
    World.add(world, shootingPlanet);
};

//행성 당기기
//행성을 당길 수 있는지 확인
let isDragging = false;

//슈팅이 가능한지
let isShooting = false;

//마우스 사용을 위한 Matter.js 선언
var Mouse = Matter.Mouse;
let mouse = Mouse.create(render.canvas);

//마우스 이벤트
window.addEventListener('mousedown', (event)=>{
    const mousePosition = {
        //마우스 x, y좌표
        x : event.clientX,
        y : event.clientY
    };
    const distanceToPlanet = Math.sqrt(
        (mousePosition.x - shootingPlanet.position.x) ** 2 + 
        (mousePosition.y - shootingPlanet.position.y)**2 
    )
    if(distanceToPlanet < shootingPlanet.circleRadius){
        //드래그 가능
        isDragging = true;
        console.log("click")
    }
});


window.addEventListener('mousemove', (event) => {
    //클릭 후 드래그 했을때만 작동
    if(isDragging){
        const newPosition = {
            x : mouse.position.x,
            y : mouse.position.y
        };

        Body.setPosition(shootingPlanet, {
            x : mouse.position.x,
            y : mouse.position.y
        })
    }
})

window.addEventListener('mouseup', (event)=>{
    if(isDragging){
        isShooting = true;
    }else return;

        //놓는 위치를 저장하는 변수
        const releasePosition = {
            x : mouse.position.x,
            y : mouse.position.y
        };
    
    //힘이 적용되는 방향을 구하는 변수
    const forceDirection = {
        x : 200 - releasePosition.x,
        y : 300 - releasePosition.y
    }
    
    Body.applyForce(shootingPlanet, shootingPlanet.position, {
        x : forceDirection.x *0.0007,
        y : forceDirection.y*0.0007
    });
    
    Body.setStatic(shootingPlanet, false);
    
    isDragging = false;

    isShooting = false;

    setTimeout(()=>{
        createPlanet();
    }, 1000);
});

Events.on(engine, 'collisionStart', (event) => {
    event.pairs.forEach((collision) => {

        if (collision.bodyA.index == collision.bodyB.index) {
         
            const index = collision.bodyA.index;

            if (index === PLANETS.length - 1) {
                return;
            }
               
            World.remove(world, [collision.bodyA, collision.bodyB]);

            // 저장한 index값에 1을 더해 새로 제작
            const newPlanet = PLANETS[index + 1];
            const newBody = Bodies.circle(
                // 부딪힌 지점의 x,y값
                collision.collision.supports[0].x,
                collision.collision.supports[0].y,
                newPlanet.radius,
                {
                    // 행성이 합쳐졌으므로 index값 1 증가
                    index : index + 1,
                    // 렌더 새로 해주기
                    render: { sprite : { texture: `./img/${newPlanet.name}.png` } },
                }
            );

            // 월드에 더해줌
            World.add(world, newBody);
        }

               if( !((collision.bodyA.name === "deadLine" || collision.bodyA.name === "skyBlue"))) {
            collision.bodyB.deadCheck = true;
            console.log("bodyA check = " + collision.bodyA.deadCheck)
            console.log("bodyB check = " + collision.bodyB.deadCheck)
        }
           
       
        // console.log((collision.bodyA.deadCheck || collision.bodyB.deadCheck) && (collision.bodyA.name === "deadCircle" || collision.bodyB.name === "deadCircle"))
        // if( (collision.bodyA.deadCheck || collision.bodyB.deadCheck) && (collision.bodyA.name === "deadCircle" || collision.bodyB.name === "deadCircle") )
        //     alert("Game Over");
        const dx = collision.bodyA.position.x - collision.bodyB.position.x;
        const dy = collision.bodyA.position.y - collision.bodyB.position.y

        const d = Math.sqrt((dx)**2 + (dy)**2)
        if( ( collision.bodyA.deadCheck) && (d >= 200 ))
        alert("Game Over");

       
      });
})

///함수실행
createPlanet();
