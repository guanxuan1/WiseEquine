package cn.grassland.equine.infrastructure.persistence.codegen;

import com.baomidou.mybatisplus.generator.FastAutoGenerator;
import com.baomidou.mybatisplus.generator.engine.AbstractTemplateEngine;
import com.baomidou.mybatisplus.generator.engine.FreemarkerTemplateEngine;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import javax.lang.model.SourceVersion;

/** Generates reviewable persistence adapters for one bounded context into a fresh build directory. */
public final class PersistenceGenerator {
    private PersistenceGenerator() {}

    public static void main(String[] args) throws Exception {
        if (args.length < 2) throw new IllegalArgumentException("Usage: <context> <table> [more tables]");
        var url = System.getenv("EQUINE_CODEGEN_JDBC_URL");
        if (url == null || url.isBlank()) throw new IllegalArgumentException("Set EQUINE_CODEGEN_JDBC_URL");
        var root = Path.of(System.getProperty("equine.codegen.output", "target/codegen"));
        var output = generate(root, args[0], Arrays.asList(args).subList(1, args.length),
            url, System.getenv("EQUINE_CODEGEN_USER"), System.getenv("EQUINE_CODEGEN_PASSWORD"));
        System.out.println("Generated persistence sources: " + output.toAbsolutePath());
    }

    static Path generate(Path root, String context, List<String> tables, String url, String user, String password)
            throws Exception {
        if (!context.matches("[a-z][a-z0-9]*(\\.[a-z][a-z0-9]*)*") || !SourceVersion.isName(context)) {
            throw new IllegalArgumentException("Use a lowercase Java package such as portal.topics");
        }
        if (tables.isEmpty() || new HashSet<>(tables).size() != tables.size()
                || tables.stream().anyMatch(name -> !name.matches("[a-z][a-z0-9]*(_[a-z0-9]+)*"))) {
            throw new IllegalArgumentException("List distinct, exact lowercase table names");
        }

        Files.createDirectories(root);
        var output = Files.createTempDirectory(root, "review-");
        FastAutoGenerator.create(url, user, password)
            .globalConfig(global -> global.outputDir(output.toString()).disableOpenDir())
            .packageConfig(packages -> packages.parent("cn.grassland.equine." + context + ".infrastructure.persistence")
                .entity("record").mapper("mapper"))
            .strategyConfig(strategy -> {
                strategy.addInclude(tables);
                strategy.entityBuilder().formatFileName("%sRow").enableTableFieldAnnotation().disableSerialVersionUID();
                strategy.mapperBuilder().disableMapperXml();
                strategy.serviceBuilder().disableService().disableServiceImpl();
                strategy.controllerBuilder().disable();
            })
            .templateEngine(new FreemarkerTemplateEngine() {
                @Override
                public AbstractTemplateEngine batchOutput() {
                    Set<String> found = new HashSet<>();
                    for (var table : getConfigBuilder().getTableInfoList()) {
                        found.add(table.getName().toLowerCase(Locale.ROOT));
                        if (table.getFields().stream().filter(field -> field.isKeyFlag()).count() != 1) {
                            throw new IllegalStateException("BaseMapper requires a single primary key: " + table.getName());
                        }
                    }
                    if (!found.equals(Set.copyOf(tables))) {
                        throw new IllegalStateException("Requested tables do not match the visible database metadata: " + found);
                    }
                    return super.batchOutput();
                }
            })
            .execute();
        return output;
    }
}
