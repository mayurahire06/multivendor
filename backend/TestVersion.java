import org.springframework.security.core.userdetails.UserDetailsService;
public class TestVersion {
    public static void main(String[] args) {
        for (java.lang.reflect.Method m : UserDetailsService.class.getMethods()) {
            System.out.println(m.toString());
        }
    }
}
