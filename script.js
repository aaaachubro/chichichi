// 食物选择器网页版 - 修复版
// 简化版代码，确保所有浏览器都能正常运行

// 全局变量
var foodCategories = [];
var isSpinning = false;
var currentAngle = 0;
var targetAngle = 0;
var spinDuration = 2000;
var spinStartTime = 0;
var wheel, result, spinBtn;

// 初始化函数
function init() {
    // 获取DOM元素
    wheel = document.getElementById('wheel');
    result = document.getElementById('result');
    spinBtn = document.getElementById('spinBtn');
    
    // 绑定事件
    if (spinBtn) {
        if (spinBtn.addEventListener) {
            spinBtn.addEventListener('click', spin, false);
        } else if (spinBtn.attachEvent) {
            spinBtn.attachEvent('onclick', spin);
        } else {
            spinBtn.onclick = spin;
        }
    }
    
    // 加载食物类别
    loadFoodCategories();
}

// 加载食物类别
function loadFoodCategories() {
    // 直接设置食物类别，不使用setTimeout避免异步问题
    foodCategories = [
        "快餐", "火锅", "烧烤", "川菜", "粤菜",
        "日料", "韩料", "西餐", "甜品", "奶茶",
        "麻辣烫", "披萨", "汉堡", "炸鸡", "寿司"
    ];
    generateWheel();
}

// 生成转盘分区
function generateWheel() {
    if (!wheel || foodCategories.length === 0) return;
    
    // 清空SVG
    wheel.innerHTML = '';
    
    // 固定尺寸
    var segmentCount = foodCategories.length;
    var anglePerSegment = 360 / segmentCount;
    var colors = getWheelColors(segmentCount);
    var centerX = 200;
    var centerY = 200;
    var radius = 180;
    
    // 创建所有扇形分区
    for (var i = 0; i < segmentCount; i++) {
        var startAngle = i * anglePerSegment;
        var endAngle = (i + 1) * anglePerSegment;
        
        // 计算扇形路径
        var startRad = (startAngle - 90) * Math.PI / 180;
        var endRad = (endAngle - 90) * Math.PI / 180;
        
        var startX = centerX + radius * Math.cos(startRad);
        var startY = centerY + radius * Math.sin(startRad);
        var endX = centerX + radius * Math.cos(endRad);
        var endY = centerY + radius * Math.sin(endRad);
        
        // 创建SVG路径
        var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M ' + centerX + ' ' + centerY + ' L ' + startX + ' ' + startY + ' A ' + radius + ' ' + radius + ' 0 0 1 ' + endX + ' ' + endY + ' Z');
        path.setAttribute('fill', colors[i]);
        path.setAttribute('stroke', '#333');
        path.setAttribute('stroke-width', '2');
        wheel.appendChild(path);
    }
    
    // 创建所有文字元素
    for (var i = 0; i < segmentCount; i++) {
        var startAngle = i * anglePerSegment;
        var midAngle = startAngle + anglePerSegment / 2;
        
        // 计算文字位置
        var textRadius = radius - 40;
        var textRad = (midAngle - 90) * Math.PI / 180;
        var textX = centerX + textRadius * Math.cos(textRad);
        var textY = centerY + textRadius * Math.sin(textRad);
        
        // 创建SVG文字
        var text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', textX);
        text.setAttribute('y', textY);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('font-size', '14');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#333');
        
        // 旋转文字以保持水平
        var textAngle = midAngle;
        text.setAttribute('transform', 'rotate(' + textAngle + ', ' + textX + ', ' + textY + ')');
        
        // 设置文本内容
        if (text.textContent !== undefined) {
            text.textContent = foodCategories[i];
        } else {
            text.innerText = foodCategories[i];
        }
        wheel.appendChild(text);
    }
    
    // 创建中心圆点
    var centerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    centerCircle.setAttribute('cx', centerX);
    centerCircle.setAttribute('cy', centerY);
    centerCircle.setAttribute('r', '10');
    centerCircle.setAttribute('fill', '#e74c3c');
    wheel.appendChild(centerCircle);
}

// 获取转盘颜色
function getWheelColors(count) {
    var baseColors = [
        '#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6',
        '#1abc9c', '#e67e22', '#34495e', '#95a5a6', '#f1c40f',
        '#16a085', '#d35400', '#27ae60', '#c0392b', '#8e44ad'
    ];
    
    var colors = [];
    for (var i = 0; i < count; i++) {
        colors.push(baseColors[i % baseColors.length]);
    }
    return colors;
}

// 获取当前时间戳
function getCurrentTime() {
    return new Date().getTime();
}

// 旋转转盘
function spin() {
    if (isSpinning || foodCategories.length === 0 || !result || !spinBtn) return;
    
    isSpinning = true;
    if (spinBtn.disabled !== undefined) {
        spinBtn.disabled = true;
    }
    
    // 设置结果文本
    if (result.textContent !== undefined) {
        result.textContent = '旋转中...';
    } else if (result.innerText !== undefined) {
        result.innerText = '旋转中...';
    }
    
    // 移除高亮
    if (result.className) {
        result.className = result.className.replace(' highlight', '');
    }
    
    // 计算随机目标角度
    var randomIndex = Math.floor(Math.random() * foodCategories.length);
    var anglePerSegment = 360 / foodCategories.length;
    var segmentCenterAngle = randomIndex * anglePerSegment + anglePerSegment / 2;
    targetAngle = currentAngle + 360 * 2 - segmentCenterAngle;
    var selectedFood = foodCategories[randomIndex];
    spinStartTime = getCurrentTime();
    
    // 开始旋转动画
    animateSpin(selectedFood);
}

// 旋转动画
function animateSpin(selectedFood) {
    if (!wheel) return;
    
    var elapsed = getCurrentTime() - spinStartTime;
    var progress = Math.min(elapsed / spinDuration, 1);
    
    // 简单线性动画
    var rotation = currentAngle + (targetAngle - currentAngle) * progress;
    
    // 更新转盘旋转
    if (wheel.style.transform !== undefined) {
        wheel.style.transform = 'rotate(' + rotation + 'deg)';
    } else if (wheel.style.webkitTransform !== undefined) {
        wheel.style.webkitTransform = 'rotate(' + rotation + 'deg)';
    }
    
    if (progress < 1) {
        // 使用setTimeout代替requestAnimationFrame
        setTimeout(function() {
            animateSpin(selectedFood);
        }, 16);
    } else {
        // 旋转结束
        isSpinning = false;
        if (spinBtn && spinBtn.disabled !== undefined) {
            spinBtn.disabled = false;
        }
        
        // 计算最终角度
        var anglePerSegment = 360 / foodCategories.length;
        var selectedIndex = foodCategories.indexOf(selectedFood);
        var finalAngle = 360 - (selectedIndex * anglePerSegment + anglePerSegment / 2);
        currentAngle = finalAngle % 360;
        
        // 更新最终旋转位置
        if (wheel.style.transform !== undefined) {
            wheel.style.transform = 'rotate(' + currentAngle + 'deg)';
        } else if (wheel.style.webkitTransform !== undefined) {
            wheel.style.webkitTransform = 'rotate(' + currentAngle + 'deg)';
        }
        
        // 高亮显示结果
        highlightResult(selectedFood);
        highlightWheelSegment(selectedFood);
    }
}

// 高亮显示结果
function highlightResult(food) {
    if (!result) return;
    
    // 设置结果文本
    if (result.textContent !== undefined) {
        result.textContent = '🎯 恭喜你！选中了：' + food + ' 🎯';
    } else if (result.innerText !== undefined) {
        result.innerText = '🎯 恭喜你！选中了：' + food + ' 🎯';
    }
    
    // 添加高亮类
    if (result.className) {
        if (result.className.indexOf('highlight') === -1) {
            result.className += ' highlight';
        }
    } else {
        result.className = 'highlight';
    }
    
    // 5秒后恢复正常样式
    setTimeout(function() {
        if (result && result.className) {
            result.className = result.className.replace(' highlight', '');
        }
    }, 5000);
}

// 高亮显示转盘选中部分
function highlightWheelSegment(food) {
    if (!wheel) return;
    
    // 获取所有path元素
    var paths = [];
    if (wheel.querySelectorAll) {
        paths = wheel.querySelectorAll('path');
    } else if (wheel.getElementsByTagName) {
        paths = wheel.getElementsByTagName('path');
    }
    
    for (var i = 0; i < paths.length; i++) {
        if (foodCategories[i] === food) {
            // 保存原始颜色
            var originalColor = paths[i].getAttribute('fill');
            // 设置高亮颜色
            paths[i].setAttribute('fill', '#ffd700');
            
            // 3秒后恢复原始颜色
            setTimeout(function(path, color) {
                return function() {
                    if (path) {
                        path.setAttribute('fill', color);
                    }
                };
            }(paths[i], originalColor), 3000);
        }
    }
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    if (document.addEventListener) {
        document.addEventListener('DOMContentLoaded', init, false);
    } else if (document.attachEvent) {
        document.attachEvent('onreadystatechange', function() {
            if (document.readyState === 'complete') {
                init();
            }
        });
    }
} else {
    init();
}
