$(document).ready(function () {
  $(".web-btn").click(function () {
    $(".popup").addClass("active");
  });

  $(".popup-close").click(function () {
    $(".popup").removeClass("active");
  });


 // 이미지 버튼 클릭 횟수
    let count = 0;
  
   $(".popup-img").click(function(){count++;
    if(count % 2 === 1){
      $(".pj-img-box").addClass("active");
     }
     else{
      $("pj-img-box").removeClass("active");
     }
    });
});

