package com.modelshop.config;

import com.modelshop.entity.Role;
import com.modelshop.entity.User;
import com.modelshop.entity.Product;
import com.modelshop.entity.Topic;
import com.modelshop.entity.Post;
import com.modelshop.entity.Voucher;
import com.modelshop.repository.RoleRepository;
import com.modelshop.repository.UserRepository;
import com.modelshop.repository.ProductRepository;
import com.modelshop.repository.TopicRepository;
import com.modelshop.repository.PostRepository;
import com.modelshop.repository.VoucherRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private VoucherRepository voucherRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Initialize Roles if not present
        Role adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_ADMIN").build()));

        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_USER").build()));

        // 2. Initialize default Admin user if not present
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@hungmhshop.com")
                    .fullName("System Administrator")
                    .phone("0123456789")
                    .address("HungMHShop Headquarters")
                    .active(true)
                    .roles(new HashSet<>(Arrays.asList(adminRole, userRole)))
                    .build();
            userRepository.save(admin);
            System.out.println(">>> DatabaseInitializer: Created default admin account (username: 'admin', password: 'admin123')");
        }

        // 3. Initialize default regular user if not present (for test shopping)
        if (!userRepository.existsByUsername("user")) {
            User user = User.builder()
                    .username("user")
                    .password(passwordEncoder.encode("user123"))
                    .email("user@hungmhshop.com")
                    .fullName("Normal Test User")
                    .phone("0987654321")
                    .address("123 Street, City")
                    .active(true)
                    .roles(new HashSet<>(Arrays.asList(userRole)))
                    .build();
            userRepository.save(user);
            System.out.println(">>> DatabaseInitializer: Created default test user account (username: 'user', password: 'user123')");
        }

        // 4. Initialize some product ratings/discounts if they are all 0
        List<Product> products = productRepository.findAll();
        if (!products.isEmpty()) {
            boolean hasDiscounts = products.stream().anyMatch(p -> p.getDiscountPercent() != null && p.getDiscountPercent() > 0);
            if (!hasDiscounts) {
                // Set some default discounts and ratings for testing
                for (int i = 0; i < products.size(); i++) {
                    Product p = products.get(i);
                    if (i % 3 == 0) {
                        p.setDiscountPercent(15);
                        p.setRating(4.8);
                        p.setFiveStarCount(12);
                    } else if (i % 3 == 1) {
                        p.setDiscountPercent(20);
                        p.setRating(5.0);
                        p.setFiveStarCount(8);
                    } else {
                        p.setRating(4.5);
                        p.setFiveStarCount(5);
                    }
                    productRepository.save(p);
                }
                System.out.println(">>> DatabaseInitializer: Populated default ratings, fiveStarCounts, and discountPercents for existing products.");
            }
        }

        // 5. Initialize some topics and posts if database has none
        if (topicRepository.count() == 0) {
            Topic topic1 = Topic.builder()
                    .name("Tin Tức Gundam")
                    .slug("tin-tuc-gundam")
                    .sortOrder(1)
                    .description("Các tin tức nóng hổi về mô hình lắp ráp Gunpla, mô hình robot.")
                    .createdBy(1L)
                    .status(1)
                    .build();
            topicRepository.save(topic1);

            Topic topic2 = Topic.builder()
                    .name("Đánh Giá Mô Hình")
                    .slug("danh-gia-mo-hinh")
                    .sortOrder(2)
                    .description("Bài viết đánh giá chi tiết tỉ mỉ các loại scale figures và mô hình chính hãng.")
                    .createdBy(1L)
                    .status(1)
                    .build();
            topicRepository.save(topic2);

            System.out.println(">>> DatabaseInitializer: Created default topics ('tin-tuc-gundam', 'danh-gia-mo-hinh')");

            if (postRepository.count() == 0) {
                Post post1 = Post.builder()
                        .topicId("tin-tuc-gundam")
                        .slug("huong-dan-rap-gundam-aerial-cho-nguoi-moi")
                        .title("Hướng Dẫn Ráp Gundam Aerial Cho Người Mới Bắt Đầu")
                        .description("Một bài viết chi tiết giới thiệu cách lắp ráp mô hình HG Gundam Aerial một cách chuẩn xác, hạn chế ghẻ và hư hỏng nhựa.")
                        .detail("Chào mừng các bạn đến với cẩm nang lắp ráp của HungMHShop! Gundam Aerial là một trong những mẫu HG (High Grade) hot nhất hiện nay nhờ độ chi tiết ấn tượng và thiết kế đẹp mắt trong anime 'Mobile Suit Gundam: The Witch from Mercury'.\n\nĐể bắt đầu, bạn cần chuẩn bị các dụng cụ cơ bản sau:\n1. Kềm cắt nhựa chuyên dụng (Nipper)\n2. Dao trổ/dao gọt nub (Hobby Knife)\n3. Dũa mài hoặc giấy nhám mịn (Grid từ 800 - 2000).\n\nCác bước thực hiện cơ bản:\n- Bước 1: Cắt part ra khỏi runner. Lưu ý không cắt sát runner quá để tránh làm lẹm nhựa. Hãy để lại một khoảng thừa (khoảng 1mm).\n- Bước 2: Dùng dao trổ gọt nhẹ nhàng phần nhựa thừa đó cho bằng phẳng.\n- Bước 3: Dùng dũa hoặc giấy nhám mài mịn để làm mờ hoàn toàn vết cắt.\n- Bước 4: Lắp ráp các bộ phận theo đúng sách hướng dẫn đính kèm.\n\nChúc các bạn có những giây phút trải nghiệm ráp mô hình thú vị!")
                        .image("https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800")
                        .type("news")
                        .createdBy(1L)
                        .status(1)
                        .build();
                postRepository.save(post1);

                Post post2 = Post.builder()
                        .topicId("danh-gia-mo-hinh")
                        .slug("review-chi-tiet-hg-gundam-calibarn")
                        .title("Review Chi Tiết HG 1/144 Gundam Calibarn - Siêu Phẩm Cuối Phim")
                        .description("Đánh giá toàn diện mẫu HG Gundam Calibarn từ khớp vai, vũ khí chổi bay độc đáo tới hệ thống decal đổi màu cầu vồng lung linh.")
                        .detail("HG Gundam Calibarn là mẫu kit được mong chờ nhất của dòng sản phẩm Ad Stella. Với tông màu trắng chủ đạo pha lẫn các chi tiết rainbow đổi màu tuyệt đẹp, mẫu kit này thực sự là một siêu phẩm trưng bày.\n\nƯu điểm:\n- Biên độ cử động khớp vai cực tốt, cho phép tạo nhiều tư thế cầm chổi pháo hoành tráng.\n- Phụ kiện đi kèm có đế đứng mini nâng đỡ vũ khí pháo chổi bay.\n- Nhựa trắng mịn màng và chất lượng khớp rất cứng cáp.\n\nKhuyết điểm:\n- Nhiều chi tiết decal nhỏ đòi hỏi sự tỉ mỉ khi dán.\n- Phần gót chân hơi nhỏ nên nếu không có đế đứng sẽ hơi khó giữ thăng bằng.\n\nĐánh giá chung: 9/10 sao. Rất đáng tiền để sưu tầm!")
                        .image("https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800")
                        .type("review")
                        .createdBy(1L)
                        .status(1)
                        .build();
                postRepository.save(post2);

                System.out.println(">>> DatabaseInitializer: Created default test posts.");
            }
        }

        // 6. Initialize default vouchers if database has none
        if (voucherRepository.count() == 0) {
            Voucher v1 = Voucher.builder()
                    .code("WELCOME50")
                    .discountAmount(50000.0)
                    .minOrderAmount(200000.0)
                    .expiryDate(java.time.LocalDateTime.of(2026, 12, 31, 23, 59, 59))
                    .active(true)
                    .discountType("FLAT")
                    .build();
            voucherRepository.save(v1);

            Voucher v2 = Voucher.builder()
                    .code("GUNDAM10")
                    .discountAmount(100000.0)
                    .minOrderAmount(1000000.0)
                    .expiryDate(java.time.LocalDateTime.of(2026, 8, 15, 23, 59, 59))
                    .active(true)
                    .discountType("FLAT")
                    .build();
            voucherRepository.save(v2);

            Voucher v3 = Voucher.builder()
                    .code("FLASH20")
                    .discountAmount(20000.0)
                    .minOrderAmount(150000.0)
                    .expiryDate(java.time.LocalDateTime.of(2026, 6, 30, 23, 59, 59))
                    .active(false)
                    .discountType("FLAT")
                    .build();
            voucherRepository.save(v3);

            Voucher v4 = Voucher.builder()
                    .code("WELCOME10")
                    .discountAmount(10.0)
                    .minOrderAmount(0.0)
                    .expiryDate(java.time.LocalDateTime.of(2026, 12, 31, 23, 59, 59))
                    .active(true)
                    .discountType("PERCENT")
                    .build();
            voucherRepository.save(v4);

            Voucher v5 = Voucher.builder()
                    .code("HUNGMHSHOP50K")
                    .discountAmount(50000.0)
                    .minOrderAmount(300000.0)
                    .expiryDate(java.time.LocalDateTime.of(2026, 12, 31, 23, 59, 59))
                    .active(true)
                    .discountType("FLAT")
                    .build();
            voucherRepository.save(v5);

            System.out.println(">>> DatabaseInitializer: Created default vouchers ('WELCOME50', 'GUNDAM10', 'FLASH20', 'WELCOME10', 'HUNGMHSHOP50K')");
        }
    }
}
